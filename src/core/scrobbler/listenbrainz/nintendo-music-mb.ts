import type { BaseSong } from '@/core/object/song';
import { debugLog } from '@/util/util';
import { getExtensionVersion } from '@/util/util-browser';

export const NINTENDO_MUSIC_CONNECTOR_ID = 'nintendo-music';

const MB_API = 'https://musicbrainz.org/ws/2';
const REQUEST_DELAY = 1100;
const CONTACT = 'https://github.com/pinapelz/web-scrobbler';

export interface MbTrackMatch {
	artistCredit: string;
	artistMbids: string[];
	recordingMbid: string;
	releaseMbid: string;
	releaseGroupMbid?: string;
	releaseTitle: string;
}

interface MbArtistCredit {
	name: string;
	joinphrase?: string;
	artist: { id: string };
}

interface MbTrack {
	title: string;
	length?: number | null; // in ms
	'artist-credit'?: MbArtistCredit[];
	recording: { id: string; title: string };
}

interface MbRelease {
	id: string;
	title: string;
	'artist-credit': MbArtistCredit[];
	'release-group'?: { id: string };
	relations?: { url?: { resource: string } }[];
	media?: { tracks?: MbTrack[] }[];
}

let lastRequestAt = 0;
let queue: Promise<unknown> = Promise.resolve();

function mbFetch<T>(path: string, params: Record<string, string>): Promise<T> {
	const run = async (): Promise<T> => {
		const url = new URL(`${MB_API}/${path}`);
		for (const [key, value] of Object.entries({ ...params, fmt: 'json' })) {
			url.searchParams.set(key, value);
		}

		// retry up to 3 times with delay
		for (let attempt = 0; ; attempt++) {
			const wait =
				lastRequestAt + REQUEST_DELAY * (attempt + 1) - Date.now();
			if (wait > 0) {
				await new Promise((resolve) => setTimeout(resolve, wait));
			}
			lastRequestAt = Date.now();

			const response = await fetch(url, {
				headers: {
					Accept: 'application/json',
					'User-Agent': `Nintendo-Music-Web-Scrobbler/${getExtensionVersion()} ( ${CONTACT} )`,
				},
			});
			if (response.ok) {
				return (await response.json()) as T;
			}
			if (response.status !== 503 || attempt >= 2) {
				throw new Error(
					`MusicBrainz ${response.status} for ${url.pathname}`,
				);
			}
		}
	};

	const result = queue.then(run, run);
	queue = result.catch(() => undefined);
	return result;
}

// Normalize a title for comparison
export function normalizeTitle(text: string): string {
	return text
		.normalize('NFKC')
		.toLowerCase()
		.replace(/[‘’′]/g, "'")
		.replace(/[“”]/g, '"')
		.replace(/…/g, '...')
		.replace(/\s+/g, ' ')
		.trim();
}

function lucenePhrase(text: string): string {
	return `"${text.replace(/[\\"]/g, '\\$&')}"`;
}

function creditText(credit: MbArtistCredit[]): string {
	return credit.map((c) => c.name + (c.joinphrase ?? '')).join('');
}

function isLinkedToNintendoMusic(release: MbRelease): boolean {
	return (release.relations ?? []).some((relation) =>
		/^https?:\/\/(music|m)\.nintendo\.com\//.test(
			relation.url?.resource ?? '',
		),
	);
}

const releaseCache = new Map<string, Promise<MbRelease | null>>();
const trackCache = new Map<string, MbTrackMatch | null>();

// Find a release in MusicBrainz that matches the given album title and is linked to Nintendo Music. Returns null if not found.
function findRelease(album: string): Promise<MbRelease | null> {
	// don't look up if manual correction has already been made
	const key = normalizeTitle(album);
	const cached = releaseCache.get(key);
	if (cached) {
		return cached;
	}

	const lookup = (async () => {
		const search = await mbFetch<{ releases?: MbRelease[] }>('release', {
			query: [
				`release:${lucenePhrase(album)}`,
				'label:Nintendo',
				'status:official',
				'format:"Digital Media"',
			].join(' AND '),
			limit: '10',
		});
		const candidates = (search.releases ?? [])
			.filter((release) => normalizeTitle(release.title) === key)
			.slice(0, 3);
		let fallback: MbRelease | null = null;
		for (const candidate of candidates) {
			const release = await mbFetch<MbRelease>(
				`release/${candidate.id}`,
				{ inc: 'artist-credits recordings url-rels release-groups' },
			);
			if (isLinkedToNintendoMusic(release)) {
				return release;
			}
			fallback ??= release;
		}
		return fallback;
	})();

	releaseCache.set(key, lookup);
	// Forget failures so the next play retries.
	lookup.catch(() => releaseCache.delete(key));
	return lookup;
}

export function pickTrack(
	tracks: MbTrack[],
	title: string,
	durationSec?: number | null,
): MbTrack | undefined {
	const wanted = normalizeTitle(title);
	const matches = tracks.filter(
		(track) =>
			normalizeTitle(track.title) === wanted ||
			normalizeTitle(track.recording.title) === wanted,
	);
	if (matches.length <= 1 || !durationSec) {
		return matches[0];
	}

	const target = durationSec * 1000;
	const distance = (track: MbTrack) => Math.abs((track.length ?? 0) - target);
	return matches.reduce((best, track) =>
		distance(track) < distance(best) ? track : best,
	);
}

// Attempt to look up a Nintendo Music track in MusicBrainz
// Returns null if not found
export async function lookupNintendoMusicTrack(
	album: string,
	title: string,
	durationSec?: number | null,
): Promise<MbTrackMatch | null> {
	const key = `${normalizeTitle(album)}\u0000${normalizeTitle(title)}`;
	const cached = trackCache.get(key);
	if (cached !== undefined) {
		return cached;
	}

	let release: MbRelease | null;
	try {
		release = await findRelease(album);
	} catch (err) {
		debugLog(`MusicBrainz lookup failed: ${String(err)}`, 'warn');
		return null;
	}

	const tracks = (release?.media ?? []).flatMap((m) => m.tracks ?? []);
	const track = pickTrack(tracks, title, durationSec);
	const credit = track?.['artist-credit'] ?? release?.['artist-credit'];

	const match: MbTrackMatch | null =
		release && track && credit
			? {
					artistCredit: creditText(credit),
					artistMbids: credit.map((c) => c.artist.id),
					recordingMbid: track.recording.id,
					releaseMbid: release.id,
					releaseGroupMbid: release['release-group']?.id,
					releaseTitle: release.title,
				}
			: null;

	trackCache.set(key, match);
	return match;
}

// public function to lookup a song in MB
export async function lookupSong(song: BaseSong): Promise<MbTrackMatch | null> {
	if (song.connector.id !== NINTENDO_MUSIC_CONNECTOR_ID) {
		return null;
	}
	if (
		song.flags.isCorrectedByUser ||
		song.flags.isRegexEditedByUser?.artist
	) {
		return null;
	}
	const album = song.getAlbum();
	const track = song.getTrack();
	if (!album || !track) {
		return null;
	}
	// look a song up only if the user has not manually corrected the artist or track name
	return lookupNintendoMusicTrack(album, track, song.getDuration());
}
