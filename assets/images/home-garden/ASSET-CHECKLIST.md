# Home Garden Asset Checklist

This is the canonical generation list for the standalone home-gardening section. The page is wired to these paths so you can drop files into the right folders and they will be picked up automatically.

## Current Scan Status (April 8, 2026)
- Launch backgrounds: found
- Launch crop visuals: found for all listed crop families
- Launch sustainable asset visuals: found for all listed asset families
- Launch how-to guide cards: found for all listed sustainable assets
- Launch UI art: found
- Launch decor, containers, tools: found
- Note: `curry-leaf-*` filenames are used on disk and are handled in code for `curry-leaves`.
- Note: `compost-bin.jpeg` is used on disk and is handled in code as a fallback.

## 1) Backgrounds
Place these in `assets/images/home-garden/backgrounds/`.

- [ ] `balcony-starter.png`
- [ ] `terrace-kitchen-patch.png`
- [ ] `kitchen-window-corner.png`
- [ ] `apartment-rooftop.png`
- [ ] `shaded-corner.png`
- [ ] `rainy-season-balcony.png`
- [ ] `heat-stress-scene.png`
- [ ] `indoor-night-care.png`

## 2) Crop Art
Place these in `assets/images/home-garden/crops/`.

For every crop, generate:
- [ ] `<slug>-icon.png`
- [ ] `<slug>-stage-1.png`
- [ ] `<slug>-stage-2.png`
- [ ] `<slug>-stage-3.png`
- [ ] `<slug>-stage-4.png`
- [ ] `<slug>-harvest.png`
- [ ] `<slug>-guide.png`

Crop slugs:
- [ ] `tulsi`
- [ ] `mint`
- [ ] `coriander`
- [ ] `spinach`
- [ ] `methi`
- [ ] `green-chilli`
- [ ] `tomato`
- [ ] `brinjal`
- [ ] `okra`
- [ ] `spring-onion`
- [ ] `curry-leaves`
- [ ] `lemon`
- [ ] `aloe-vera`
- [ ] `beans`

## 3) Sustainable Assets
Place the main asset visuals in `assets/images/home-garden/sustainable/`.
Place the how-to illustrations in `assets/images/home-garden/guide-cards/`.

For every sustainable asset, generate:
- [ ] `sustainable/<slug>.png`
- [ ] `guide-cards/<slug>-howto.png`

Asset slugs:
- [ ] `compost-bin`
- [ ] `vermicompost-tub`
- [ ] `cocopeat-mix`
- [ ] `potting-mix`
- [ ] `mulch-layer`
- [ ] `wick-bottle`
- [ ] `self-watering-planter`
- [ ] `rain-bucket`
- [ ] `neem-spray`
- [ ] `seedling-tray`
- [ ] `shade-cloth`
- [ ] `bamboo-stake`
- [ ] `compact-trellis`

## 4) UI Art
Place these in `assets/images/home-garden/ui/`.

- [ ] `home-garden-badge.png`
- [ ] `home-garden-tip-card.png`
- [ ] `home-garden-mission-card.png`
- [ ] `home-garden-progress.png`
- [ ] `home-garden-pest-alert.png`
- [ ] `home-garden-heat-alert.png`
- [ ] `home-garden-monsoon-alert.png`
- [ ] `home-garden-success-stamp.png`

## 5) Effects
Place these in `assets/images/home-garden/effects/`.

- [ ] `watering-splash.png`
- [ ] `compost-boost.png`
- [ ] `growth-shimmer.png`
- [ ] `harvest-pop.png`
- [ ] `pest-scare.png`
- [ ] `heat-stress.png`

## 6) Decorative Art
Place these in `assets/images/home-garden/decor/`.

- [ ] `railing-planter.png`
- [ ] `hanging-pot.png`
- [ ] `clay-pot-stack.png`
- [ ] `herb-label.png`
- [ ] `crate-planter.png`
- [ ] `rooftop-edge.png`

## 7) Containers
These are optional but useful if you want dedicated visuals for the layout and cards. Place them in `assets/images/home-garden/containers/`.

- [ ] `clay-pot.png`
- [ ] `grow-bag.png`
- [ ] `seed-tray.png`
- [ ] `rectangular-tray.png`
- [ ] `hanging-basket.png`
- [ ] `raised-bed.png`
- [ ] `vertical-planter.png`
- [ ] `window-box.png`

## 8) Tools
Place these in `assets/images/home-garden/tools/`.

- [ ] `watering-can.png`
- [ ] `hand-sprayer.png`
- [ ] `pruning-shears.png`
- [ ] `trowel.png`
- [ ] `seed-scoop.png`
- [ ] `moisture-meter.png`
- [ ] `support-stakes.png`
- [ ] `shade-net.png`

## 9) Why This Is Complete For The First Build
This list covers the original idea well enough for a real first release:
- Original plants for home use in Indian households
- Original sustainable assets that are practical and DIY-friendly
- Educational assets for what, why, how to use, and how to make
- UI art and feedback art for the same main-game shell style
- Backgrounds and decor that make the section feel separate from the main farm game

## 10) What Could Make It Better Later
These are strong additions if you want a richer version later, but they are not required to start:
- `backgrounds/balcony-starter-summer.png`
- `backgrounds/balcony-starter-monsoon.png`
- `backgrounds/terrace-kitchen-patch-summer.png`
- `backgrounds/terrace-kitchen-patch-monsoon.png`
- `backgrounds/kitchen-window-corner-summer.png`
- `backgrounds/kitchen-window-corner-monsoon.png`
- `guide-cards/leaf-yellowing.png`
- `guide-cards/leaf-spots.png`
- `guide-cards/wilting.png`
- `guide-cards/pest-infestation.png`
- `guide-cards/healthy-vs-stressed.png`
- `guide-cards/compost-before.png`
- `guide-cards/compost-after.png`
- `guide-cards/mulch-before.png`
- `guide-cards/mulch-after.png`
- `guide-cards/self-watering-before.png`
- `guide-cards/self-watering-after.png`
- `guide-cards/transplanting.png`
- `guide-cards/pruning.png`
- `guide-cards/seed-starting.png`
- `ui/tip-north.png`
- `ui/tip-west.png`
- `ui/tip-south.png`
- `ui/tip-east.png`
- `ui/mobile-badge.png`
- `ui/mobile-tip-card.png`
- `ui/mobile-guide-card.png`
- `Seed packet art for each crop family` can be added later if you want a more packaged storefront feel.
- `Lock / unlock states` can be added later if you want beginner and advanced progression tiers.

## 11) Content Rules
- Keep everything original and distinct from the existing farm pages.
- Keep the plants common, useful, and realistic for Indian homes.
- Keep sustainable assets practical and explainable with simple DIY steps.
- Keep the visuals compatible with the main-game UI shell.
- Prefer consistent naming so files can be dropped in without code changes.
