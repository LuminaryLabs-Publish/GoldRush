# Gold Rush · Mercy Crossing

[Play on GitHub Pages](https://luminarylabs-publish.github.io/GoldRush/)

Stake a claim. Board at the yellow marker with **E**. Strike gold, decide how much to risk and cash out at a wagon. Press **Q** to find the nearest mine, then use **E** at rails and furnaces. The ledger saves banked gold in this browser on this origin.

Use WASD to walk, Shift to sprint, mouse or arrows to aim, left click or Space to fire and R to reload. Escape pauses solo play. The title looks down the live Mercy Crossing main street. Select **Play intro** for the original Gold Rush audio and slap-down entrance. Reduced motion holds the camera and street still. Settings control sound and rendering quality.

## Deployment

[Gold Rush Pages](https://github.com/LuminaryLabs-Publish/GoldRush/actions/workflows/deploy.yml) validates, builds and deploys every push to main. It checks the live entry page against the build digest and exercises solo and WebRTC play. Pages should use **GitHub Actions** as its publishing source.

## Source and release

The project in [game](game/) uses the Nexus Engine 0.0.7 branch pinned at ca2a2584b3d173b245a11101ecf7abd0c8fd968b. Its upstream package label is still 0.0.5. The source was brought forward from the Mercy Crossing revision 12991ad0. Only the public game assets and runtime are distributed here.

From the game directory with Node 24 and npm, run `npm ci`, then `npm run check` and `npm run stage`. The root index and assets are a static snapshot at /GoldRush/. The live deployment uses the new build from game/dist. Use `npm run preview` for local review. Install Playwright Chromium for browser checks. Use `npm run proof:public` with `-- --url http://localhost:4173/GoldRush/` for local proof. Add `--mine --review` for the underground and save route.

The optional dedicated server starts with `npm run serve:online` after building. Open http://127.0.0.1:8091/GoldRush/ in two browsers. The static site uses peer hosting. Never expose a local server without appropriate deployment controls.

[Review record](docs/qualification.md) · [Source notes](docs/credits.md)
