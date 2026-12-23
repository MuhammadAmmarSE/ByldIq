import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";

import type { BookingSite } from "@/services/booking";

import { BookingWidget } from "./BookingWidget";
import { BOOKING_SITE, DISCOVERY_CALL, TECHNICAL_REVIEW } from "./testing/booking-api.mjs";
import { installFakeBookingApi } from "./testing/fake-fetch";

const types = [DISCOVERY_CALL, TECHNICAL_REVIEW] as BookingSite["types"];

const meta = {
  title: "Booking/BookingWidget",
  component: BookingWidget,
  args: { site: BOOKING_SITE as BookingSite },
  beforeEach: () => installFakeBookingApi({ types: types as never }),
} satisfies Meta<typeof BookingWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ChooseATime: Story = {
  play: async ({ canvas }) => {
    await expect((await canvas.findAllByRole("button", { name: /times free/ }))[0]).toBeVisible();
  },
};

export const SeveralKinds: Story = {
  args: { site: { open: true, host: "Sam Lee", types } },
};

export const Details: Story = {
  play: async ({ canvas }) => {
    const [day] = await canvas.findAllByRole("button", { name: /times free/ });
    if (day) await userEvent.click(day);
    const [time] = within(await canvas.findByRole("list", { name: /^Free times/ })).getAllByRole(
      "button",
    );
    if (time) await userEvent.click(time);
    await expect(canvas.getByLabelText("Your name")).toBeVisible();
  },
};

export const DetailsWithProblem: Story = {
  play: async (context) => {
    await Details.play?.(context);
    await userEvent.click(context.canvas.getByRole("button", { name: /^Book \d/ }));
    await expect(context.canvas.getByLabelText("Your name")).toHaveFocus();
  },
};

export const DarkWithProblem: Story = {
  globals: { theme: "dark" },
  play: DetailsWithProblem.play,
};
