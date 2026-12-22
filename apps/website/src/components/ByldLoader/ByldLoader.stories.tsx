import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ByldLoader } from "./ByldLoader";
import { BYLD_LOADERS } from "./ByldLoader.catalog";

const meta = {
  title: "Foundation/ByldLoader",
  component: ByldLoader,
  argTypes: {
    variant: { control: "select", options: BYLD_LOADERS.map((loader) => loader.variant) },
  },
} satisfies Meta<typeof ByldLoader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      {BYLD_LOADERS.map(({ variant, title }) => (
        <div key={variant} className="flex flex-col items-center gap-3">
          <ByldLoader variant={variant} label={`Loading, ${title}`} />
          <span className="text-muted font-mono text-xs">{variant}</span>
        </div>
      ))}
    </div>
  ),
};
