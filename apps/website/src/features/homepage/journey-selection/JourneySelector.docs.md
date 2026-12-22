# JourneySelector

CLAUDE.md Part 10's Journey Selection Engine and the homepage's `h1`: one
question, five answers.

Choosing a card stores the journey (it survives reloads) and takes the
visitor to `#your-path`, where `AdaptiveHero` shows a working demo of it.
Each card is a plain link to that section, so it works without JavaScript,
from the keyboard, and with "open in new tab".

The visitor changes their mind with the tabs in that section or by picking
another card, so there is no separate reset.

Analytics: `journey_hovered`, `journey_selected` (with `previousJourney`).
