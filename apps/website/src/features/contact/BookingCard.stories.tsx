import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BookingCard } from "./BookingCard";

const meta = {
  title: "Contact/BookingCard",
  component: BookingCard,
} satisfies Meta<typeof BookingCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Placeholder: Story = {};

export const WithBookingPage: Story = {
  args: { bookingUrl: "https://booking.example.com/byld-iq" },
};
