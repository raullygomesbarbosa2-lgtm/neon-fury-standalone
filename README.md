# Neon Fury: Ruas de Ouro — standalone build

This project uses the public playable bundle and public media assets for the creator's Loopit game, served locally in the app and on the project's own static site. The Loopit share-page UI and the remote Loopit runtime are not loaded. A small compatibility layer implements the runtime hooks used by the game using React, React Three Fiber, Three.js, and local asset files. There is no Firebase configuration or game backend.

## Build

- Web: `npm install && npm run build` (static output in `dist/`).
- Android: the GitHub Actions workflow builds the web assets, packages them in the Android app, and produces a landscape APK.

The installed APK contains the game code, all 79 referenced image/audio assets, and open-source JavaScript dependencies for offline use. It needs no account and does not call Firebase or a game API. The game has not been verified on a physical phone unless a release says otherwise.

## Important rights note

The creator retains whatever rights they lawfully hold in the game's output and media. Loopit's current Terms of Service describe use of Loopit's app/services as personal and non-commercial unless otherwise expressly authorized. This repository does not include Loopit's proprietary runtime; before selling or monetizing any distribution, the creator should verify that their rights in the generated game code and assets cover that commercial use, and ask Loopit for written clarification if uncertain.

Third-party software is installed through npm; see their respective license files in the installed packages.
