# Changelog

## [0.1.16](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.15...axi-sdk-js-v0.1.16) (2026-12-31)


### Features

* **axi-sdk-js:** add helpers for field projection, truncation and list counts ([#330](https://github.com/kunchenguid/axi/issues/330)) ([7445ade](https://github.com/kunchenguid/axi/commit/7445adea5c15c6a0bd6576c2956312199644b7b6))

## [0.1.15](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.14...axi-sdk-js-v0.1.15) (2026-12-25)


### Bug Fixes

* **axi-sdk-js:** detect npm-global installs under nvm-windows 1.x ([#323](https://github.com/kunchenguid/axi/issues/323)) ([7d35014](https://github.com/kunchenguid/axi/commit/7d35014d58f59cb2741cb8db923ff8663f3625cb)), closes [#269](https://github.com/kunchenguid/axi/issues/269)

## [0.1.14](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.13...axi-sdk-js-v0.1.14) (2026-11-05)


### Bug Fixes

* **axi-sdk-js:** remove duplicate managed SessionStart hooks ([#261](https://github.com/kunchenguid/axi/issues/261)) ([72b139e](https://github.com/kunchenguid/axi/commit/72b139eeba5451d0422e8ca919c6a81500996ecd)), closes [#259](https://github.com/kunchenguid/axi/issues/259)

## [0.1.13](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.12...axi-sdk-js-v0.1.13) (2026-10-02)


### Bug Fixes

* **axi-sdk-js:** make generated OpenCode plugin load on OpenCode 2 ([#225](https://github.com/kunchenguid/axi/issues/225)) ([ff42516](https://github.com/kunchenguid/axi/commit/ff4251638be344239e96df2ef42c97e97526de10))

## [0.1.12](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.11...axi-sdk-js-v0.1.12) (2026-09-16)


### Bug Fixes

* **axi-sdk-js:** handle stdout EPIPE gracefully ([#199](https://github.com/kunchenguid/axi/issues/199)) ([b0a73b2](https://github.com/kunchenguid/axi/commit/b0a73b2657a341a96a276718fff6d2763b787a5a))

## [0.1.11](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.10...axi-sdk-js-v0.1.11) (2026-08-19)


### Features

* **sdk:** project-scope session-start hook install, status, and uninstall ([#140](https://github.com/kunchenguid/axi/issues/140)) ([b7dbc13](https://github.com/kunchenguid/axi/commit/b7dbc1324ce637f08835ce5c45783a24287511f2))


### Bug Fixes

* **axi-sdk-js:** route initialize and resolveContext failures through the AXI error contract ([#122](https://github.com/kunchenguid/axi/issues/122)) ([fb27ce9](https://github.com/kunchenguid/axi/commit/fb27ce96128d63bc26b6664f74f9bf98a03dfcf2))

## [0.1.10](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.9...axi-sdk-js-v0.1.10) (2026-08-06)


### Features

* **axi-sdk-js:** add dependency-free version fast path ([#124](https://github.com/kunchenguid/axi/issues/124)) ([0802fa8](https://github.com/kunchenguid/axi/commit/0802fa8563e1c744b93464ad6dd5ef3facd7ee6d))

## [0.1.9](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.8...axi-sdk-js-v0.1.9) (2026-07-01)


### Bug Fixes

* **axi-sdk-js:** resolve portable hook command from npm wrapper shims ([#67](https://github.com/kunchenguid/axi/issues/67)) ([eddde85](https://github.com/kunchenguid/axi/commit/eddde85bcd6035d2e1390596aff2af2daa10b1a3))

## [0.1.8](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.7...axi-sdk-js-v0.1.8) (2026-06-24)


### Features

* **axi-sdk-js:** add built-in self-update command ([#60](https://github.com/kunchenguid/axi/issues/60)) ([d6560fc](https://github.com/kunchenguid/axi/commit/d6560fca9e6dd8fdd9672bb8fa49e740ca86658f))

## [0.1.7](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.6...axi-sdk-js-v0.1.7) (2026-05-23)


### Bug Fixes

* **axi-sdk-js:** make session hook setup explicit ([#42](https://github.com/kunchenguid/axi/issues/42)) ([66a68a2](https://github.com/kunchenguid/axi/commit/66a68a2e42f2506879fb5e53eca9c5d41314c83f))

## [0.1.6](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.5...axi-sdk-js-v0.1.6) (2026-05-12)


### Features

* **axi-sdk-js:** add OpenCode ambient integration ([#38](https://github.com/kunchenguid/axi/issues/38)) ([fc54e94](https://github.com/kunchenguid/axi/commit/fc54e9476210f5f6b20ed27a8b370142eac63a1e))


### Bug Fixes

* use canonical Codex hooks feature ([81a8dc7](https://github.com/kunchenguid/axi/commit/81a8dc79760f8fb06988275fc8973dcf5a678d81))
* write canonical Codex hooks config key ([99e2e66](https://github.com/kunchenguid/axi/commit/99e2e66ea5081eeb32d2e2f3fc50582715941552))

## [0.1.5](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.4...axi-sdk-js-v0.1.5) (2026-04-24)


### Bug Fixes

* **axi-sdk-js:** install portable session hook commands ([#33](https://github.com/kunchenguid/axi/issues/33)) ([fb5ae20](https://github.com/kunchenguid/axi/commit/fb5ae200f2710bfb65cac00fff995c88d79f8f32))

## [0.1.4](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.3...axi-sdk-js-v0.1.4) (2026-04-03)


### Features

* **cli:** add explicit argv support ([#25](https://github.com/kunchenguid/axi/issues/25)) ([7b1202b](https://github.com/kunchenguid/axi/commit/7b1202b1be9a4c1349e16630dc1b99aede827f54))

## [0.1.3](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.2...axi-sdk-js-v0.1.3) (2026-04-02)


### Features

* **cli:** add version flag support ([#23](https://github.com/kunchenguid/axi/issues/23)) ([e05e312](https://github.com/kunchenguid/axi/commit/e05e312c5341175c1babe1a0c067a60a773f75f9))

## [0.1.2](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.1...axi-sdk-js-v0.1.2) (2026-04-02)


### Features

* better encapsulation of args handling in sdk ([#21](https://github.com/kunchenguid/axi/issues/21)) ([c7414b5](https://github.com/kunchenguid/axi/commit/c7414b50f20b1dd6c28b0f10007f3f8fd761e116))

## [0.1.1](https://github.com/kunchenguid/axi/compare/axi-sdk-js-v0.1.0...axi-sdk-js-v0.1.1) (2026-04-02)


### Features

* axi-sdk-js ([#18](https://github.com/kunchenguid/axi/issues/18)) ([309ef60](https://github.com/kunchenguid/axi/commit/309ef60c25cc0843764245cd2fc65f5a1f918d00))
