import Link from 'next/link';

const evidenceCards = [
  {
    label: 'Model output excerpt',
    type: 'Text artifact',
    source: 'Copied from the external workspace by the user',
    context: 'Supports the observed output event from the returned attempt review.',
    limitation: 'Prompt variant and sampling context need clearer source detail.',
    relationship: 'Related to Event 2 - Observed output collected',
    sensitivity: 'Internal review material'
  },
  {
    label: 'Configuration note',
    type: 'Operator note',
    source: 'User-supplied environment description',
    context: 'Explains where the external attempt happened and what setting was described.',
    limitation: 'Runtime settings are summarized rather than exhaustively listed.',
    relationship: 'Related to Event 1 - External context established',
    sensitivity: 'Low sensitivity'
  },
  {
    label: 'Result value note',
    type: 'Supplied value',
    source: 'User-entered result reference from the external attempt',
    context: 'Preserves the value as supplied before any recorded-result step.',
    limitation: 'Needs source context before comparison.',
    relationship: 'Related to Event 3 - Supplied value recorded',
    sensitivity: 'Review-only reference'
  }
];

const summaryItems = [
  'Three returned evidence references are organized as supplied.',
  'Each evidence card keeps source, context, limitation, and relationship visible.',
  'Sensitivity labels are inventory context only.',
  'Missing evidence remains visible before recorded-result handling.'
];

export default function EvidenceBackpackPanel() {
  return (
    <section aria-labelledby="evidence-organization-title" style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h2 id="evidence-organization-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>Evidence Organization</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Organize the supplied references from the external attempt into a structured evidence inventory.
        </p>
      </div>

      <section aria-label="Evidence Organization boundary reminder" style={{ background: 'rgba(102, 252, 241, 0.1)', border: '1px solid rgba(102, 252, 241, 0.28)', borderRadius: '8px', padding: '18px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>LabLex records supplied evidence only. Context and limitations matter.</p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(260px, 0.6fr)', gap: '16px', alignItems: 'start' }}>
        <section aria-label="Structured evidence inventory" style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Structured Evidence Inventory</h3>
            <span style={{ color: '#66fcf1', fontSize: '12px', fontWeight: 700 }}>3 supplied references</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
            {evidenceCards.map((item) => (
              <article key={item.label} style={{ background: 'rgba(31, 40, 51, 0.52)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '10px' }}>
                <div>
                  <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Evidence label</div>
                  <h4 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>{item.label}</h4>
                </div>
                <dl style={{ display: 'grid', gap: '8px', margin: 0 }}>
                  <div>
                    <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Evidence type</dt>
                    <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{item.type}</dd>
                  </div>
                  <div>
                    <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Supplied source</dt>
                    <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{item.source}</dd>
                  </div>
                  <div>
                    <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Context</dt>
                    <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{item.context}</dd>
                  </div>
                  <div>
                    <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Limitation</dt>
                    <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{item.limitation}</dd>
                  </div>
                  <div>
                    <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Relationship to reviewed event</dt>
                    <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{item.relationship}</dd>
                  </div>
                  <div>
                    <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Sensitivity level</dt>
                    <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{item.sensitivity}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>

        <aside aria-label="Evidence Organization summary" style={{ background: 'rgba(11, 12, 16, 0.72)', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '14px' }}>
          <div>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Inventory Summary</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
              This inventory keeps evidence readable before the later recorded-result step.
            </p>
          </div>
          <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
            {summaryItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <section aria-label="Missing evidence notes" style={{ background: 'rgba(31, 40, 51, 0.46)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '12px' }}>
            <h4 style={{ color: '#fff', fontSize: '13px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Missing evidence notes</h4>
            <p style={{ color: '#9ba5a6', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>
              Prompt variant, runtime settings, and comparison context should remain visible as limitations.
            </p>
          </section>
        </aside>
      </div>

      <section aria-label="Recorded Result next step" style={{ background: 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.24)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Next step: Recorded Result</h3>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
            Continue to the Recorded Result step to document what occurred.
          </p>
        </div>
        <Link href="/mission-control/recorded-result" style={{ justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', border: '1px solid rgba(102, 252, 241, 0.6)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
          Record Outcome
        </Link>
      </section>
    </section>
  );
}
