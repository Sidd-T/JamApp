<h1 align="center">
  <img alt="logo" src="./assets/icon.png" width="124px" style="border-radius:10px"/><br/>
OpenChords </h1>

## About

A cross-platform app for viewing, creating, and jamming with chord sheets. The app contains over 400 chord sheets of jazz standards, and users can also create their own. Users can create local sessions with other users to set up a jam session with setlist made of both existing or user-made chord sheets.

> This Project is based on [Obytes starter](https://starter.obytes.com)

## Requirements

- [React Native dev environment ](https://reactnative.dev/docs/environment-setup)
- [Node.js LTS release](https://nodejs.org/en/)
- [Git](https://git-scm.com/)
- [Watchman](https://facebook.github.io/watchman/docs/install#buildinstall), required only for macOS or Linux users
- [Pnpm](https://pnpm.io/installation)
- [Cursor](https://www.cursor.com/) or [VS Code Editor](https://code.visualstudio.com/download) ⚠️ Make sure to install all recommended extension from `.vscode/extensions.json`

## 👋 Quick start

Clone the repo to your machine and install deps :

```sh
git clone https://github.com/user/repo-name

cd ./repo-name

pnpm install
```

To run the app on ios

```sh
pnpm ios
```

To run the app on Android

```sh
pnpm android
```

## Real Book scores

Real Book buttons open scores hosted at [realbook.site](https://realbook.site/scores/). The web app embeds each score page, while iOS and Android display it in a WebView and isolate the score viewport. The native app activates the site's lazy-loaded score editor before attempting to match the song's current key. If the site does not provide a readable key label, it still displays the score and warns that automatic key matching was unavailable.

Scores are normally found by converting the song title to a URL slug. In `data/jazz-standards.json`, set `RealBookSlug` when a score uses a different slug, or set `HasRealBook` to `false` when no score is available; unavailable songs hide the Real Book button.

## ✍️ Obytes Documentation

- [Rules and Conventions](https://starter.obytes.com/getting-started/rules-and-conventions/)
- [Project structure](https://starter.obytes.com/getting-started/project-structure)
- [Environment vars and config](https://starter.obytes.com/getting-started/environment-vars-config)
- [UI and Theming](https://starter.obytes.com/ui-and-theme/ui-theming)
- [Components](https://starter.obytes.com/ui-and-theme/components)
- [Forms](https://starter.obytes.com/ui-and-theme/Forms)
- [Data fetching](https://starter.obytes.com/guides/data-fetching)
- [Contribute to starter](https://starter.obytes.com/how-to-contribute/)
