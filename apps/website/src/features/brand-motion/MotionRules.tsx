import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";

const RULES = [
  {
    title: "One clock",
    body: "Every loader runs a 2.4 second cycle, so two on one screen stay in step. Use 1.5 seconds inside a button and 3.6 for a full-page wait.",
  },
  {
    title: "Calm, never bouncy",
    body: "Pieces ease in and stop. Nothing overshoots or wobbles, and only Compass turns.",
  },
  {
    title: "Show the shape of what's coming",
    body: "If the layout is known, use Wireframe or a skeleton. Keep Compass for waits that have no shape of their own.",
  },
  {
    title: "Still works with motion off",
    body: "When someone has asked for reduced motion, each loader rests in its finished state: the plan stays drawn, the layers stay stacked.",
  },
];

export function MotionRules() {
  return (
    <section className="space-y-8">
      <Heading variant="h2">Rules that keep them one family</Heading>
      <div className="grid gap-x-14 gap-y-8 md:grid-cols-2">
        {RULES.map(({ title, body }) => (
          <div key={title} className="space-y-2">
            <Heading variant="h5" as="h3">
              {title}
            </Heading>
            <Text className="text-muted">{body}</Text>
          </div>
        ))}
      </div>
    </section>
  );
}
