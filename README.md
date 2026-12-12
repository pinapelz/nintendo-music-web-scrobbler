<div align="center">

<p>
	<img width="128" src="./src/icons/main/universal.svg"/>
</p>
<h1>Nintendo Music Web Scrobbler</h1>
</div>

Nintendo Music Web Scrobbler is a fork of [Web Scrobbler](https://github.com/web-scrobbler/web-scrobbler) that only scrobbles from Nintendo Music. This is effectively the original Web Scrobbler but with all connectors removed and some minor UI adjustments, it can be installed along side the original project.

## How does it handle the missing artist field?
This fork sends the artist field as `Nintendo Co., Ltd.` for Last.fm and Libre.fm as this is how they expect it ([reference](https://github.com/kawaiiDango/pano-scrobbler/issues/508#issuecomment-2449505340)). Pleroma and Maloja both also get the artist field set as `Nintendo Co., Ltd.`

ListenBrainz organizes the tracks differently, and has a non-genric artist field for tracks. To handle this, a lookup is first done on MusicBrainz to fetch the correct track information that ListenBrainz expects. If a match cannot be found then `Nintendo Co., Ltd.` is set as the fallback, users will then have to manually edit their scrobbled on the ListenBrainz site.

Hopefully one day Nintendo decides to actually add the missing information to we don't need to put up with this shenanigans.

> Note: The infobox in the extension will always show `Nintendo Co., Ltd.`, ListenBrainz will receive the right data though.

| Service | Artist field |
| --- | --- |
| Last.fm, Libre.fm, Maloja, Pleroma | `Nintendo Co., Ltd.` <br> <img width="724" height="49" alt="image" src="https://github.com/user-attachments/assets/38897ec6-255b-4dfb-bfd0-6acddcce3211" /> |
| ListenBrainz | Looks up the track on MusicBrainz. Falls back to `Nintendo Co., Ltd.` if no match is found <br> <img width="944" height="87" alt="image" src="https://github.com/user-attachments/assets/f9ec898d-a25e-499d-bb16-5edf5d81531b" /> |


## Supported Services

-   [Last.fm][LastFm]
-   [Libre.fm][LibreFm]
-   [ListenBrainz][ListenBrainz]
-   [Maloja][Maloja]
-   [Pleroma][Pleroma]

## Installation

The extension can only be installed as an **unpacked extension**. You can find pre-built versions for Chrome and Firefox in the [Releases](https://github.com/pinapelz/nintendo-music-web-scrobbler/releases/latest) tab.

For Chrome download the .zip file and then follow the instructions [here](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world) on how to load an unpacked extension (load using the "chorme" folder in the zip).

For Firefox download the .xpi file and navigate to `about:addons` in your search bar. Then select the cog icon and `Install Add-on From File`

## Development

### Build the extension

Before building the extension you should install dependencies:

```sh
# Install dependencies
> npm install

# Build the extension
> npm run build firefox
# or
> npm run build chrome
# or (requires Xcode (xcrun and xcodebuild))
> npm run build safari
```

The built extension is available in `build` directory. You can install it as an
unpacked extension from this directory.

The detailed build instruction is available [here][BuildInstructions].

## Privacy Policy

See the [privacy policy][Privacy].

## License

Licensed under the [MIT License][License].

<!-- Badges -->

[CrowdinBadge]: https://badges.crowdin.net/web-scrobbler-test/localized.svg
[AmoBadge]: https://img.shields.io/amo/v/web-scrobbler.svg?label=firefox&logo=firefox-browser&logoColor=white
[CodacyBadge]: https://app.codacy.com/project/badge/Grade/ab1b7aac4f4f4f0d84a2ff3906be05cf
[CodacyCoverageBadge]: https://app.codacy.com/project/badge/Coverage/ab1b7aac4f4f4f0d84a2ff3906be05cf
[DiscordBadge]: https://img.shields.io/discord/716363971070001202?logo=discord&logoColor=white&color=7289dA
[EdgeBadge]: https://img.shields.io/badge/dynamic/json?label=edge&logo=microsoft-edge&query=%24.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fobiekdelmkmlgnhddmmnpnfhngejbnnc
[GitHubActionsBadge]: https://img.shields.io/github/actions/workflow/status/web-scrobbler/web-scrobbler/test.yml
[WebStoreBadge]: https://img.shields.io/chrome-web-store/v/hhinaapppaileiechjoiifaancjggfjm.svg?label=chrome&logo=google-chrome&logoColor=white
[AppleStoreBadge]: https://img.shields.io/itunes/v/6449224218?label=safari&logo=apple&logoColor=white

<!-- Docs -->

[BuildInstructions]: https://github.com/web-scrobbler/web-scrobbler/wiki/Setup-development-environment
[Contributing]: https://github.com/web-scrobbler/web-scrobbler/blob/master/.github/CONTRIBUTING.md
[DocsUnpacked]: https://developer.chrome.com/extensions/getstarted#unpacked
[License]: https://github.com/web-scrobbler/web-scrobbler/blob/master/LICENSE.md
[Privacy]: https://github.com/web-scrobbler/web-scrobbler/blob/master/src/_locales/en/privacy.md
[Translations]: https://github.com/web-scrobbler/web-scrobbler/wiki/Translate-the-extension

<!-- Download -->

[Amo]: https://addons.mozilla.org/en-US/firefox/addon/web-scrobbler/
[Edge]: https://microsoftedge.microsoft.com/addons/detail/web-scrobbler/obiekdelmkmlgnhddmmnpnfhngejbnnc
[WebStore]: https://chrome.google.com/webstore/detail/lastfm-scrobbler/hhinaapppaileiechjoiifaancjggfjm
[AppleStore]: https://apps.apple.com/app/web-scrobbler/id6449224218

<!-- Other -->

[DownloadChromeExt]: https://addons.opera.com/extensions/details/app_id/kipjbhgniklcnglfaldilecjomjaddfi

<!-- Related pages -->

[Codacy]: https://app.codacy.com/gh/web-scrobbler/web-scrobbler/dashboard
[Discord]: https://discord.com/invite/u99wNWw
[GitHubActions]: https://github.com/web-scrobbler/web-scrobbler/actions
[Twitter]: https://twitter.com/web_scrobbler
[Crowdin]: https://crowdin.com/project/web-scrobbler-test

<!-- Services -->

[LastFm]: http://www.last.fm/
[LibreFm]: https://libre.fm/
[ListenBrainz]: https://listenbrainz.org/
[Maloja]: https://github.com/krateng/maloja
[Pleroma]: https://pleroma.social/

<!-- Wiki pages -->

[WikiDev]: https://github.com/web-scrobbler/web-scrobbler/wiki/Connectors-development
[WikiTempAddon]: https://github.com/web-scrobbler/web-scrobbler/wiki/Install-a-temporary-add-on
[WikiUnpacked]: https://github.com/web-scrobbler/web-scrobbler/wiki/Install-an-unpacked-extension
