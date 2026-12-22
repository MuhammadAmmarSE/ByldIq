import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { EmailCard } from "./EmailCard";

const meta = {
  title: "Contact/EmailCard",
  component: EmailCard,
} satisfies Meta<typeof EmailCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
