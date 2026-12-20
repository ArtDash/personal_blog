import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"

export const ExampleCard: QuartzComponentConstructor = () => {
  const Component: QuartzComponent = ({ cfg }) => (
    <aside class="example-card">
      <strong>{cfg.pageTitle}</strong>
      <p>Digital garden</p>
    </aside>
  )

  Component.css = `
    .example-card {
      border: 1px solid var(--lightgray);
      border-radius: 0.5rem;
      padding: 0.75rem;
    }
    .example-card p { margin: 0.5rem 0 0; }
  `

  return Component
}
