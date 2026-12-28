# Gold Rush release review

[Play Mercy Crossing](https://luminarylabs-publish.github.io/GoldRush/) · [Pages builds](https://github.com/LuminaryLabs-Publish/GoldRush/actions/workflows/deploy.yml)

The release contains the playable source, Nexus factories, original game cues, browser assets, release bundle and reproduction tools. GitHub builds the game from the lockfile and uploads only the validated `game/dist` directory. The root copy is a snapshot for static hosting. The workflow builds afresh on each main push.

## Production validation of 9d229a1

Three review passes covered the source, a clean rebuild and the live game. The [Pages run](https://github.com/LuminaryLabs-Publish/GoldRush/actions/runs/52214845541) passed its deployment and browser checks. The broader production review remains open.

| Area | Result | Remaining check |
| --- | --- | --- |
| Progression | The live Mother Lode run paid 37 gold plus an 8-gold refining bonus. Buying the steel pick left 10 banked and 45 lifetime gold after reload. | A refused save showed a successful purchase that disappeared on reload. A damaged history could prevent the ledger from opening. Verify recovery and the displayed balance in both cases. |
| Multiplayer | The Pages test completed a 12-gold heist. In two local WebRTC runs both clients agreed on the payout, but the eliminated rider still saw the winner at zero. | Compare both final scoreboards and both saved balances. Two separate public attempts from a restricted network timed out. Repeat across independent networks and test sustained public capacity. |
| Engine and factories | The locked Nexus (Monarch) Engine revision `ca2a258` reports package version `0.0.5`. The separate `0.0.7` trial at `7f5f012` passed the local title and mine route. The release retains the locked revision. | Check the runtime revision directly. Reordering two cast families in a test copy swapped rider roles without failing validation. Verify the rendered roles as well as the model counts. |
| Presentation | The title, original audio cues and animated entrance passed. Compact layouts could obscure a strike or leave the pause control looking blank. | Recheck controls during play, visual detail on target devices and 60 FPS on a physical desktop GPU. The software renderer cannot qualify that target. |

## Live Mercy Crossing title

This review supersedes the still cover and zero-triangle title measurements from the previous release at `810f8f4`. The title shares the gameplay renderer, world, train and rider factories. Only the title has the display gold, moving crew, angled camera and rolling wheel assemblies. It hides the refinery mesh to keep the approach to the station visible. The lobby restores the train, refineries and camera.

| Review | Observation and change | Check |
| --- | --- | --- |
| First view | New detailed batches drew overlapping storefronts at the origin. Initialize instance counts at zero. The lantern and chimney hid the miners and engine. Moved the camera and cleared the sightline. | Compared the street at 1200 × 708, 920 × 580 and 390 × 844. Confirmed the station, mine, crew and gold read separately. |
| Composition and motion | Reframed tablet and phone views. Added a guarded lamp, irregular reflective nuggets and a separate wheel assembly for the moving train. | Inspected high detail and performance views. Checked the 42-second station loop at 60 samples per second, with the tail clear of the camera before the reset. Reproduced the arrival from Nexus receipts on seeds 1879, 1880 and 1881. |
| Release | The original Unity cue files, playback code, and slap-down keyframes are unchanged. The retired cover no longer ships in the bundle. | The Chromium title test compares rendered frames and checks the match clock, wealth, replay and quick timing, shot decoding, skip, Escape, mute, reduced motion, fresh voice and lobby entry. The production preview also passed entry, mining, 12-gold extraction, reload and mobile ledger verification. Tested controls at 1200 × 708, 390 × 844, 844 × 390, 768 × 1024 and 320 × 568. |

Motion pauses when the tab is hidden. Reduced motion holds a rendered view. Title rendering is scheduled at up to 30 Hz on hardware and 12 Hz on software to limit idle work. These are scheduling limits. The reviews used Chromium with SwiftShader and make no hardware frame-rate claim.

## Previous release review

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
| Local live title, intro and responsive controls | `node tools/proof/title.mjs` with `npm run preview` running |
| Public claim, wagon and ledger | `npm run proof:public -- --review` |
| Public mine, rail, assay and permanent upgrade | `npm run proof:public -- --mine --review` |
| Public heist | `GOLDRUSH_PUBLIC_URL=https://luminarylabs-publish.github.io/GoldRush/ node tools/validation/railway-browsers.mjs --processes --suspend-lobby --heist` |
| Dedicated server | `npm run serve:online` |
| Loopback load with that server running | `node tools/validation/railway-load.mjs 100 --scramble` or `node tools/validation/railway-load.mjs 100 --heist` |
| Headed desktop test | `npm run proof:desktop` |

The desktop command runs a 4-second warmup and samples 30 seconds at a 1920 × 1080 viewport. The report includes device, render scale, movement, frame count, mean FPS, median, p95, p99 and worst interval. It requires a recognized hardware renderer, foreground motion, 60 FPS or better and p95 at or under 18.5 ms. A hidden page, resize or interruption invalidates the result. The diagnostic `--software-probe` option allows a report on CPU-only machines.
