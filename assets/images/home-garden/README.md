# Home Garden Image Brief

This folder is for the original art set for the home-gardening section. Do not reuse the current farm art. Everything here should be new and match the smaller, household-friendly theme.

For the exact generation checklist and drop-in filenames, use [ASSET-CHECKLIST.md](ASSET-CHECKLIST.md).

## Folder Structure
- `backgrounds/` - balcony, terrace, kitchen-window, rooftop, shade, monsoon, heat, indoor shelf
- `crops/` - plant icons, growth stages, harvest art, guide art
- `containers/` - pots, grow bags, trays, baskets, raised beds, planters
- `tools/` - watering, pruning, seed-starting, support, pest-care tools
- `sustainable/` - DIY home compost and water-saving assets
- `ui/` - badges, cards, alerts, progress markers, stamps
- `effects/` - splash, growth, harvest, pest, heat, compost boosts
- `decor/` - railing planters, clay pots, hanging pots, labels, rooftop details
- `guide-cards/` - item cards, how-to panels, explainers, tutorial art

## Launch Asset List

### Backgrounds
- Balcony starter scene
- Terrace garden scene
- Kitchen window herb shelf scene
- Apartment rooftop scene
- Shaded corner scene
- Rainy-season balcony scene
- Heat-stress scene
- Indoor night-care scene

### Crop Art
Each plant needs:
- Seed / starter icon
- Stage 1 growth art
- Stage 2 growth art
- Stage 3 growth art
- Stage 4 growth art
- Harvest art
- Small guide illustration

Launch plants:
- Tulsi
- Mint
- Coriander
- Spinach
- Methi
- Green chilli
- Tomato
- Brinjal
- Okra
- Spring onion
- Curry leaves
- Lemon
- Aloe vera
- Beans

### Sustainable Assets
Each item needs a card visual, and if it has a DIY guide, a simple how-to visual as well.

- Kitchen-waste compost bin
- Vermicompost tub
- Cocopeat mix bag
- Potting mix bag
- Mulch layer
- Wick-watering bottle
- Self-watering planter
- Rainwater collection bucket
- Neem spray bottle
- Seedling tray
- Shade cloth
- Bamboo support stake
- Compact trellis

### UI Art
- Home-garden badge set
- Mission card art
- Tip card art
- Progress marker art
- Pest alert card art
- Heat alert card art
- Monsoon alert card art
- Success / harvest stamp

### Effects
- Watering splash
- Compost boost
- Growth shimmer
- Harvest pop
- Pest scare
- Heat-stress cue

## Naming Suggestion
Use predictable names so future code can map to them easily.

Examples:
- `backgrounds/balcony-starter.png`
- `crops/tulsi-icon.png`
- `crops/tulsi-stage-1.png`
- `crops/tulsi-stage-4.png`
- `containers/clay-pot.png`
- `sustainable/compost-bin.png`
- `ui/home-garden-badge-water.png`
- `effects/harvest-pop.png`

## Drop-In Contract
If you create a file with the exact name listed below and place it in the matching folder, the home-garden page will load it automatically without any code changes.

### Backgrounds
- `backgrounds/balcony-starter.png`
- `backgrounds/terrace-kitchen-patch.png`
- `backgrounds/kitchen-window-corner.png`

### Crops
Use this pattern for every crop:
- `crops/<slug>-icon.png`
- `crops/<slug>-stage-1.png`
- `crops/<slug>-stage-2.png`
- `crops/<slug>-stage-3.png`
- `crops/<slug>-stage-4.png`
- `crops/<slug>-harvest.png`
- `crops/<slug>-guide.png`

Crop slugs:
- `tulsi`
- `mint`
- `coriander`
- `spinach`
- `methi`
- `green-chilli`
- `tomato`
- `brinjal`
- `okra`
- `spring-onion`
- `curry-leaves`
- `lemon`
- `aloe-vera`
- `beans`

### Sustainable Assets
Use this pattern for every sustainable asset:
- `sustainable/<slug>.png`
- `guide-cards/<slug>-howto.png`

Asset slugs:
- `compost-bin`
- `vermicompost-tub`
- `cocopeat-mix`
- `potting-mix`
- `mulch-layer`
- `wick-bottle`
- `self-watering-planter`
- `rain-bucket`
- `neem-spray`
- `seedling-tray`
- `shade-cloth`
- `bamboo-stake`
- `compact-trellis`

### UI Art
- `ui/home-garden-badge.png`
- `ui/home-garden-tip-card.png`
- `ui/home-garden-mission-card.png`
- `ui/home-garden-progress.png`
- `ui/home-garden-pest-alert.png`
- `ui/home-garden-heat-alert.png`
- `ui/home-garden-monsoon-alert.png`
- `ui/home-garden-success-stamp.png`

### Effects
- `effects/watering-splash.png`
- `effects/compost-boost.png`
- `effects/growth-shimmer.png`
- `effects/harvest-pop.png`
- `effects/pest-scare.png`
- `effects/heat-stress.png`

### Decor
- `decor/railing-planter.png`
- `decor/hanging-pot.png`
- `decor/clay-pot-stack.png`
- `decor/herb-label.png`
- `decor/crate-planter.png`
- `decor/rooftop-edge.png`

## Content Rules
- Keep everything original and distinct from the existing farm pages.
- Make the plants common, useful, and realistic for Indian homes.
- Make sustainable assets practical to use and simple enough to explain with DIY steps.
- Keep the visuals compatible with a main-game style UI shell.

## Phase 2 Improvements
These are the next art sets to add after the first release is stable:
- Seasonal variants for the three backgrounds
- Pest and disease cards for yellowing, spots, wilting, and infestation
- Before-and-after cards for composting, mulching, and self-watering
- Tutorial art for transplanting, pruning, and seed starting
- Regional tip variants for north, west, south, and east India
- Mobile-specific badge, tip, and guide-card art