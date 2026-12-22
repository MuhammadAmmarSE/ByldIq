# JourneyCard

One answer to "What are you building?": icon, title, one short line. A link,
because choosing one goes somewhere. A compact row on phones, a card from
`sm` up.

| Prop         | Type                         | Description                           |
| ------------ | ---------------------------- | ------------------------------------- |
| `journey`    | `JourneyDefinition`          | Icon, title and description.          |
| `href`       | `string`                     | Where the card leads.                 |
| `isSelected` | `boolean`                    | Current choice; sets `aria-current`.  |
| `onSelect`   | `(event, journey) => void`   | Click or Enter.                       |
| `onHover`    | `(journey: Journey) => void` | Pointer enter, for `journey_hovered`. |

Keep the description to about six words.
