import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { JourneySelector } from "./JourneySelector";

const meta = {
  title: "Homepage/JourneySelector",
  component: JourneySelector,
} satisfies Meta<typeof JourneySelector>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
