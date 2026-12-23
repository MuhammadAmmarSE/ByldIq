import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Card } from "@/components/Card";
import type { Booking } from "@/services/booking";

import { CallDetails } from "./CallDetails";
import { DISCOVERY_CALL } from "./testing/booking-api.mjs";

const booking = {
  host: "Sam Lee",
  email: "hello@example.com",
  type: DISCOVERY_CALL as Booking["type"],
  status: "confirmed",
  over: false,
  start: "2027-01-04T15:00:00.000Z",
  timezone: "America/New_York",
  name: "Alex Kim",
  sent_to: "visitor@example.com",
  join_url: "https://meet.example.com/abc",
  can_change: true,
  cancelled_by: null,
  cancel_reason: null,
  calendar: { google: "https://calendar.google.com", outlook: "https://outlook.live.com" },
} satisfies Booking;

const meta = {
  title: "Booking/CallDetails",
  component: CallDetails,
  args: {
    booking,
    token: "",
    headingRef: { current: null },
    onMove: () => undefined,
    onCancel: () => undefined,
  },
  decorators: [
    (Story) => (
      <Card className="space-y-6 p-6">
        <Story />
      </Card>
    ),
  ],
} satisfies Meta<typeof CallDetails>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ComingUp: Story = {};
export const LinkOnItsWay: Story = { args: { booking: { ...booking, join_url: null } } };
export const TooCloseToChange: Story = { args: { booking: { ...booking, can_change: false } } };
export const CanceledByUs: Story = {
  args: {
    booking: {
      ...booking,
      status: "cancelled",
      cancelled_by: "host",
      cancel_reason: "We're traveling that day.",
      calendar: null,
    },
  },
};
export const Over: Story = { args: { booking: { ...booking, over: true, calendar: null } } };
