import { CodeBlock } from "@/components/CodeBlock";
import { SectionHeader } from "@/components/SectionHeader";

const USAGE = `import { ByldLoader } from "@/components/ByldLoader";

<ByldLoader variant="draft" label="Loading page" />
<ByldLoader variant="node" size={20} duration="1.5s" label="Exporting" />`;

export function LoaderCode() {
  return (
    <section className="space-y-8">
      <SectionHeader
        heading="Using them"
        description="One component, no dependencies. Colors follow the theme, and the label is what screen readers announce."
      />
      {/* Plain text: the highlighter's green and indigo read below 4.5:1 on the dark surface. */}
      <CodeBlock code={USAGE} language="text" filename="Example.tsx" />
    </section>
  );
}
