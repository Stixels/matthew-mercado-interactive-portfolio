import type { CaseFeature } from "@/content/portfolio";

/** A case-specific section: either a process or a before and after. */
export default function CaseFeatureSection({
  feature,
}: {
  feature: CaseFeature;
}) {
  if (feature.kind === "flow") {
    return (
      <section className="block block-alt" aria-label={feature.title}>
        <div className="mm-frame">
          <h2>{feature.title}</h2>
          <ol
            className="case-flow"
            style={{ "--steps": feature.steps.length } as React.CSSProperties}
          >
            {feature.steps.map((step) => (
              <li key={step.name}>
                <h3>{step.name}</h3>
                <p>{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section className="block" aria-label={feature.title}>
      <div className="mm-frame">
        <h2>{feature.title}</h2>
        {feature.intro && <p className="block-lead">{feature.intro}</p>}
        <table className="case-compare">
          <thead>
            <tr>
              <th scope="col">Measure</th>
              <th scope="col">Before</th>
              <th scope="col">After</th>
            </tr>
          </thead>
          <tbody>
            {feature.rows.map((row) => (
              <tr key={row.measure}>
                <th scope="row">{row.measure}</th>
                <td>{row.before}</td>
                <td>{row.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
