export {};

const trackSliderSelector = 'input[type="range"]:not([max="1"])';

Connector.playerSelector = `[role="region"]:has(${trackSliderSelector})`;

const playPauseButtonSelector = `${Connector.playerSelector} [role="group"] > button[aria-busy][aria-label]`;
const FALLBACK_ARTIST = 'Nintendo Co., Ltd.';

Connector.getTrack = () => navigator.mediaSession?.metadata?.title;
Connector.getAlbum = () => navigator.mediaSession?.metadata?.album;
Connector.getArtist = () =>
	navigator.mediaSession?.metadata?.artist || FALLBACK_ARTIST;

Connector.getTrackArt = () => {
	const artwork = navigator.mediaSession?.metadata?.artwork;
	return artwork?.length ? artwork[artwork.length - 1].src : null;
};

// track slider holds the position and length in milliseconds.
const getSlider = () =>
	document.querySelector<HTMLInputElement>(
		`${Connector.playerSelector} ${trackSliderSelector}`,
	);
Connector.getDuration = () => {
	const max = Number(getSlider()?.max);
	return max ? max / 1000 : null;
};

Connector.getCurrentTime = () => {
	const value = Number(getSlider()?.value);
	return Number.isFinite(value) ? value / 1000 : null;
};

Connector.isPlaying = () => {
	const state = navigator.mediaSession?.playbackState;
	if (state && state !== 'none') {
		return state === 'playing';
	}
	// fallback to English UI label "Play"
	const label = document
		.querySelector(playPauseButtonSelector)
		?.getAttribute('aria-label');
	return label !== 'Play';
};
