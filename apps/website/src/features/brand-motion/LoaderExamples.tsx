import { ByldLoader } from "@/components/ByldLoader";
import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";

/** Sample screens only: the loaders are hidden from assistive tech because nothing is loading. */
export function LoaderExamples() {
  return (
    <section className="space-y-8">
      <SectionHeader
        heading="In the product"
        description="Sample screens at the sizes these are meant for."
      />
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <Card className="flex min-h-80 flex-col items-center justify-center gap-3 p-8 text-center lg:row-span-2 lg:min-h-96">
          <span aria-hidden="true">
            <ByldLoader variant="stack" size={132} />
          </span>
          <Heading variant="h5" as="h3">
            Building your roadmap
          </Heading>
          <Text variant="caption">
            Turning your answers into phases, risks and a suggested team.
          </Text>
        </Card>
        <Card className="flex items-center gap-5 p-6">
          <span aria-hidden="true" className="shrink-0">
            <ByldLoader variant="wireframe" size={88} />
          </span>
          <div className="space-y-1">
            <Heading variant="h6" as="h3">
              Loading case studies
            </Heading>
            <Text variant="caption">Stands in for the card until it arrives.</Text>
          </div>
        </Card>
        <Card className="flex flex-wrap items-center gap-5 p-6">
          <span className="bg-accent text-accent-foreground inline-flex min-h-12 shrink-0 items-center gap-2 rounded-md pr-5 pl-3 font-medium whitespace-nowrap">
            <span
              aria-hidden="true"
              className="flex [--color-accent:var(--color-accent-foreground)] [--color-foreground:var(--color-accent-foreground)]"
            >
              <ByldLoader variant="node" size={24} duration="1.5s" />
            </span>
            Exporting PDF
          </span>
          <Text variant="caption">Node still reads at 24px, inside a button.</Text>
        </Card>
      </div>
    </section>
  );
}
