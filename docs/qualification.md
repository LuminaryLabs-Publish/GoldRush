# Gold Rush release review

[Play Mercy Crossing](https://luminarylabs-publish.github.io/GoldRush/) · [Pages builds](https://github.com/LuminaryLabs-Publish/GoldRush/actions/workflows/deploy.yml)

The release contains the playable source, Nexus factories, original game cues, browser assets, release bundle and reproduction tools. GitHub builds the game from the lockfile and uploads only the validated `game/dist` directory. The root copy is a snapshot for static hosting. The workflow builds afresh on each main push.

## Review record

| Area | First review | Second review | Third review |
| --- | --- | --- | --- |
| Public multiplayer | The prior public guest timed out. Added TCP candidates for the existing PeerJS TURN endpoints. A separate same-origin tab link handles browsers with no usable ICE interface. | A guest joined with host animation suspended. An early leaver no longer held the train in the yard. Local TURN clients agreed on 12 gold mined, stolen and extracted, then recovered on disconnect. | [Public test one](https://github.com/LuminaryLabs-Publish/GoldRush/actions/runs/52191743376) and [repeat](https://github.com/LuminaryLabs-Publish/GoldRush/actions/runs/52191865888) passed WebRTC admission, boarding, movement and disconnect in isolated contexts. The [public heist](https://github.com/LuminaryLabs-Publish/GoldRush/actions/runs/52192222719) used two Chromium processes. Both agreed on 12 gold mined, stolen and extracted, then recovered on disconnect. |
| Frame times | The cover was drawing a hidden 3D scene. It now submits zero world triangles. Shared indices reduce repeated vertex transforms. | Validated the compact and full 12-rider meshes. Added adaptive response for long frames and capped balanced shadow refreshes to 30 Hz. | The moving 1920 × 1080 software probes measured 1.01 and 1.18 FPS at 0.5 render scale. Reduced startup allocation by deferring detailed geometry until visible. GPU performance remains unverified. |
| Visual fidelity | Reviewed the old title, town and rail car. Added a still western title plate, weathered cedar, detailed soil and three-axis rock relief to the playable scene. | Reviewed the gate and tunnel. Reduced sparkling highlights, capped slope response, and shrank nearby objective diamonds. A Mother Lode browser run paid 45 gold. | The 1080p street review showed angular peaks, dark storefronts and disconnected telegraph poles. Added stratified cliffs, projected shade, detailed shopfronts and 96 continuous wire spans. A repeat browser run banked 45 gold. The 3D models retain stylized silhouettes. |
| Unity title and sound | Matched the three original game cue hashes and checked the animation keys at 60 Hz. | Verified Chromium playback and shot decoding. The title beats begin at 1.317, 2.217 and 2.683 seconds in the full replay. | Tested Escape, skip, reduced motion, voice on normal entry, mute and the 390 × 844 layout. Mobile help, settings, lobby, boarding yard and resume passed. |
| Build and delivery | Installed the minimal release dependencies into a clean directory, reproduced 548 model identities and tested 375 mine sections. | Validated artifact boundaries, prepared static files and compared Git trees before updating main. The first static-only upload returned 404. | Added the authorized Pages workflow. The first two main pushes with it deployed successfully, including public extraction, ledger and network tests. A digest check now detects stale entry pages. |

## What the evidence covers

- All 12 mine simulations passed portal, rail, hidden seam, collapse, refinery, return and deposit checks. Browser proof covers Mother Lode and the beginner route. State replay matched 564 snapshots across three seeds.
- The optional Node server passed loopback tests with 2 and 100 socket clients. All 100 witnesses agreed on the 12-gold robbery. A separate race returned 25 extractions and 300 gold. GitHub Pages runs the peer-hosted game. The public two-player tests use one runner and do not certify independent networks or 100 online browsers.
- The desktop test measures the interval between completed JavaScript WebGL submissions while walking and turning. It includes long frames. It does not measure display scanout. The browser was using Vulkan SwiftShader. Neither the simulation clock nor headless emulation qualifies a physical desktop GPU.

## Reproduce

Use Node 24 in the game directory. Run `npm ci`, `npm run check`, then `npx playwright install chromium`. Tests use fresh browser profiles. No save is required.

| Check | Command |
| --- | --- |
| Public claim, wagon and ledger | `npm run proof:public -- --review` |
| Public mine, rail, assay and permanent upgrade | `npm run proof:public -- --mine --review` |
| Public heist | `GOLDRUSH_PUBLIC_URL=https://luminarylabs-publish.github.io/GoldRush/ node tools/validation/railway-browsers.mjs --processes --suspend-lobby --heist` |
| Dedicated server | `npm run serve:online` |
| Loopback load with that server running | `node tools/validation/railway-load.mjs 100 --scramble` or `node tools/validation/railway-load.mjs 100 --heist` |
| Headed desktop test | `npm run proof:desktop` |

The desktop command runs a 4-second warmup and samples 30 seconds at a 1920 × 1080 viewport. The report includes device, render scale, movement, frame count, mean FPS, median, p95, p99 and worst interval. It requires a recognized hardware renderer, foreground motion, 60 FPS or better and p95 at or under 18.5 ms. A hidden page, resize or interruption invalidates the result. The diagnostic `--software-probe` option allows a report on CPU-only machines.
