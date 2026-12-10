export interface ConnectorMeta {
	label: string;
	matches: string[];
	js: string;
	id: string;
	allFrames?: true;

	/**
	 * true if connector uses blocklist. Connector must implement {@link Connector.getChannelId}
	 */
	usesBlocklist?: true;

	/**
	 * true if website has its own scrobbling system the user needs to be aware of.
	 */
	hasNativeScrobbler?: true;
}

export default <ConnectorMeta[]>[
	{
		label: 'Nintendo Music',
		matches: ['*://music.nintendo.com/*'],
		js: 'nintendo-music.js',
		id: 'nintendo-music',
	},
];
