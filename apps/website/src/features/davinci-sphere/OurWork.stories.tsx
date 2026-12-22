import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { OurWork } from "./OurWork";

const meta = {
  title: "Work/OurWork",
  component: OurWork,
  args: { from: "home" },
} satisfies Meta<typeof OurWork>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
