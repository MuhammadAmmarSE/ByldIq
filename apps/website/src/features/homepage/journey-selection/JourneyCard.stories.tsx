import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { JOURNEY_DEFINITIONS } from "./data/journeys";
import { JourneyCard } from "./JourneyCard";

const [startupJourney] = JOURNEY_DEFINITIONS;
if (!startupJourney) {
  throw new Error("JOURNEY_DEFINITIONS must not be empty");
}

const meta = {
  title: "Homepage/JourneyCard",
  component: JourneyCard,
  args: {
    journey: startupJourney,
    href: "#your-path",
    isSelected: false,
  },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof JourneyCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Selected: Story = {
  args: { isSelected: true },
};
