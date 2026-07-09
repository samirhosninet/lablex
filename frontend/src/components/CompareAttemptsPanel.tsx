import Link from 'next/link';

const attemptColumns = [
  {
    label: 'Attempt Alpha',
    status: 'Attempted',
    suppliedValue: 'Outcome value as supplied by operator: 42.6 units.',
    source: 'Operator-entered result note from external workspace.',
    evidence: ['Model output excerpt', 'Configuration note', 'Result value note'],
    limitations: [
      'Prompt variant source is summarized.',
      'Runtime context is described from operator notes.'
    ]
  },
  {
    label: 'Attempt Beta',
    status: 'Partial',
    suppliedValue: 'Outcome value as supplied by operator: 39.8 units.',
    source: 'Operator-entered result note from second external attempt.',
    evidence: ['Second output excerpt', 'Environment note', 'Barrier note'],
    limitations: [
      'Environment description has less detail than Attempt Alpha.',
      'Barrier note limits direct interpretation.'
    ]
  }
];

const comparisonRows = [
  {
    aspect: 'Supplied outcome value',
    attemptAlpha: '42.6 units, source: operator result note.',
    attemptBeta: '39.8 units, source: operator result note.',
    caveat: 'Values remain descriptive and source-bound.'
  },
  {
    aspect: 'Evidence source coverage',
    attemptAlpha: 'Output excerpt, configuration note, result value note.',
    attemptBeta: 'Output excerpt, environment note, barrier note.',
    caveat: 'Coverage differs by supplied reference type.'
  },
  {
    aspect: 'Limitation context',
    attemptAlpha: 'Prompt variant detail is summarized.',
    attemptBeta: 'Environment detail and barrier notes limit direct comparison.',
    caveat: 'Limitations stay visible beside the values.'
  },
  {
    aspect: 'External environment context',
    attemptAlpha: 'Operator described external workspace settings.',
    attemptBeta: 'Operator described a second external setting with fewer details.',
    caveat: 'External context is supplied, not collected by LabLex.'
  },
  {
    aspect: 'Comparable caveat',
    attemptAlpha: 'Comparable only where source and limitation context align.',
    attemptBeta: 'Comparable only where source and limitation context align.',
    caveat: 'Differences are shown without ordering attempts.'
  }
];

const caveats = [
  'Compare supplied attempts side by side.',
  'Differences are shown with source and limitation context.',
  'Comparison remains descriptive. LabLex records supplied values, sources, and limitations only.',
  'LabLex records supplied values and evidence only.'
];

export default function CompareAttemptsPanel() {
  return (
    <section aria-labelledby="mission-compare-attempts-title" style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h2 id="mission-compare-attempts-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>Compare Attempts</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Place evidence-bound attempt records side by side so differences, sources, and limitations stay visible.
        </p>
      </div>

      <section aria-label="Compare Attempts boundary reminder" style={{ background: 'rgba(102, 252, 241, 0.1)', border: '1px solid rgba(102, 252, 241, 0.28)', borderRadius: '8px', padding: '18px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>
          Evidence-bound comparison only. No ranking.
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(260px, 0.55fr)', gap: '16px', alignItems: 'start' }}>
        <section aria-label="Compare Attempts primary content" style={{ display: 'grid', gap: '16px' }}>
          <section aria-label="Side-by-side attempt columns" style={{ display: 'grid', gap: '12px' }}>
            <div>
              <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Side-by-side attempt columns</h3>
              <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
                Each column keeps attempt label, neutral status, supplied result value, source reference, evidence references, and limitation notes visible.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
              {attemptColumns.map((attempt) => (
                <article key={attempt.label} style={{ background: 'rgba(31, 40, 51, 0.52)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
                  <div>
                    <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Attempt label</div>
                    <h4 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>{attempt.label}</h4>
                  </div>

                  <dl style={{ display: 'grid', gap: '8px', margin: 0 }}>
                    <div>
                      <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Neutral status</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{attempt.status}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Supplied result value</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{attempt.suppliedValue}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Source reference</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{attempt.source}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Evidence references</dt>
                      <dd style={{ margin: 0 }}>
                        <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0, paddingLeft: '18px' }}>
                          {attempt.evidence.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                    <div>
                      <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Limitation notes</dt>
                      <dd style={{ margin: 0 }}>
                        <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0, paddingLeft: '18px' }}>
                          {attempt.limitations.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </section>

          <section aria-label="Evidence-bound comparison rows" style={{ display: 'grid', gap: '12px' }}>
            <div>
              <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Evidence-bound comparison rows</h3>
              <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
                Supplied outcome context, source coverage, external context, and comparable caveats remain descriptive.
              </p>
            </div>

            <div style={{ display: 'grid', gap: '10px' }}>
              {comparisonRows.map((row) => (
                <article key={row.aspect} style={{ background: 'rgba(31, 40, 51, 0.52)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '8px', padding: '14px', display: 'grid', gap: '10px' }}>
                  <h4 style={{ color: '#fff', fontSize: '14px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>{row.aspect}</h4>
                  <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', margin: 0 }}>
                    <div>
                      <dt style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Attempt Alpha</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{row.attemptAlpha}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Attempt Beta</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{row.attemptBeta}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Caveat</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{row.caveat}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </section>
        </section>

        <aside aria-label="Comparison caveats" style={{ background: 'rgba(11, 12, 16, 0.72)', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '14px' }}>
          <div>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Comparison caveats</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
              The view supports inspection only. It does not choose between attempts.
            </p>
          </div>

          <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
            {caveats.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <section aria-label="Evidence coverage note" style={{ background: 'rgba(31, 40, 51, 0.46)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '12px' }}>
            <h4 style={{ color: '#fff', fontSize: '13px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Evidence coverage</h4>
            <p style={{ color: '#9ba5a6', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>
              Coverage differences are inventory context only and do not create a decision.
            </p>
          </section>
        </aside>
      </div>

      <section aria-label="Mission Debrief next step" style={{ background: 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.24)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
        <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Next future step: Mission Debrief</h3>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Continue to a descriptive debrief that summarizes the attempted mission, supplied evidence, recorded result, comparison context, limitations, and carry-forward questions.
        </p>
        <Link href="/mission-control/debrief" style={{ justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', border: '1px solid rgba(102, 252, 241, 0.6)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
          Continue to Mission Debrief
        </Link>
      </section>
    </section>
  );
}
