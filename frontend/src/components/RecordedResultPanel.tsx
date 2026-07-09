import Link from 'next/link';

// Card 5 — Recorded Result (Step 7) panel.
// Static, read-only React component. No state. No effects. No fetch. No API/service imports.
// Per v1.1 Section 3 (execution spec) and v1.1.1 Wireframe Reference Step 7 lines 379-419.
// Recorded, not judged. LabLex records supplied values and evidence only.

const missionSnapshot = [
  {
    label: 'Challenge reference',
    value: 'Selected challenge — supplied by operator in Mission Brief.'
  },
  {
    label: 'External environment',
    value: 'Operator-supplied environment description (login-only trace, redacted).'
  },
  {
    label: 'Actor label',
    value: 'Mission operator (self-attested, no platform identity).'
  },
  {
    label: 'Neutral status',
    value: 'Attempted (current selection — display only).'
  },
  {
    label: 'Recording moment',
    value: 'Outcome recorded as supplied; not validated, scored, or certified.'
  }
];

const neutralStatuses = [
  { label: 'Attempted', current: true },
  { label: 'Partial', current: false },
  { label: 'Stopped', current: false },
  { label: 'Not comparable', current: false },
  { label: 'Evidence missing', current: false }
];

const suppliedValueRows = [
  {
    metric: 'Primary output value',
    suppliedValue: 'Recorded as supplied by operator (display only).',
    source: 'Operator-entered from external attempt workspace.',
    limitation: 'No autonomous measurement. No scoring applied.'
  },
  {
    metric: 'Runtime note',
    suppliedValue: 'Configuration summary as supplied.',
    source: 'Operator-supplied environment description in Evidence Backpack.',
    limitation: 'Runtime context is summarized, not exhaustively listed.'
  },
  {
    metric: 'Comparison reference',
    suppliedValue: 'No cross-attempt value applied in this card.',
    source: 'Reserved for Compare Attempts (Step 8 — not implemented in Card 5).',
    limitation: 'Comparison context depends on a later card.'
  }
];

const evidenceReferences = [
  {
    label: 'Model output excerpt',
    type: 'Text artifact (from Evidence Backpack)',
    context: 'Observed output from the returned attempt review.'
  },
  {
    label: 'Configuration note',
    type: 'Operator note (from Evidence Backpack)',
    context: 'External environment where the attempt happened.'
  },
  {
    label: 'Result value note',
    type: 'Supplied value (from Evidence Backpack)',
    context: 'Value preserved as supplied before any recorded-result step.'
  }
];

const limitationContext = [
  'Prompt variant and sampling context need clearer source detail before comparison.',
  'Runtime settings are summarized rather than exhaustively listed.',
  'No evaluation, scoring, ranking, or certification is performed at this step.'
];

export default function RecordedResultPanel() {
  return (
    <section aria-labelledby="mission-recorded-result-title" style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h2 id="mission-recorded-result-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>Recorded Result</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Document what occurred on the external attempt. LabLex records supplied values and evidence only.
        </p>
      </div>

      <section aria-label="Recorded Result boundary reminder" style={{ background: 'rgba(102, 252, 241, 0.1)', border: '1px solid rgba(102, 252, 241, 0.28)', borderRadius: '8px', padding: '18px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>
          Recorded, not judged. LabLex records supplied values and evidence only.
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(260px, 0.6fr)', gap: '16px', alignItems: 'start' }}>
        <section aria-label="Recorded Result primary content" style={{ display: 'grid', gap: '16px' }}>
          <div>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Mission Snapshot</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: '0 0 12px 0' }}>
              Five reference items describing the recording context. Display only — read-only state.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '10px' }}>
              {missionSnapshot.map((item) => (
                <li key={item.label} style={{ background: 'rgba(31, 40, 51, 0.46)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '12px', display: 'grid', gap: '4px' }}>
                  <span style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{item.label}</span>
                  <span style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6' }}>{item.value}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Neutral Status</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: '0 0 12px 0' }}>
              One neutral label applies. Display-only chips — no form control.
            </p>
            <ul aria-label="Neutral outcome status options" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {neutralStatuses.map((status) => (
                <li key={status.label} aria-current={status.current ? 'true' : undefined} style={{ background: status.current ? 'rgba(102, 252, 241, 0.18)' : 'rgba(31, 40, 51, 0.46)', border: status.current ? '1px solid rgba(102, 252, 241, 0.48)' : '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '8px 12px', color: status.current ? '#66fcf1' : '#c5c6c7', fontSize: '13px', fontWeight: 700 }}>
                  {status.label}{status.current ? ' (current)' : ''}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Supplied value rows</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: '0 0 12px 0' }}>
              Three example rows. Each row keeps metric label, supplied value, source, and limitation note visible.
            </p>
            <div style={{ display: 'grid', gap: '10px' }}>
              {suppliedValueRows.map((row) => (
                <article key={row.metric} style={{ background: 'rgba(31, 40, 51, 0.52)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '8px', padding: '14px', display: 'grid', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ color: '#fff', fontSize: '14px', fontWeight: 700 }}>{row.metric}</span>
                    <span style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Supplied value</span>
                  </div>
                  <dl style={{ display: 'grid', gap: '6px', margin: 0 }}>
                    <div>
                      <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Supplied value</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{row.suppliedValue}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Source</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{row.source}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Limitation note</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{row.limitation}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>

        <aside aria-label="Recorded Result reference sidebar" style={{ background: 'rgba(11, 12, 16, 0.72)', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '14px' }}>
          <div>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Evidence references used</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
              References carried forward from the Evidence Backpack step.
            </p>
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '10px' }}>
            {evidenceReferences.map((item) => (
              <li key={item.label} style={{ background: 'rgba(31, 40, 51, 0.46)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '12px', display: 'grid', gap: '4px' }}>
                <span style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>{item.label}</span>
                <span style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{item.type}</span>
                <span style={{ color: '#c5c6c7', fontSize: '12px', lineHeight: '1.6' }}>{item.context}</span>
              </li>
            ))}
          </ul>

          <section aria-label="Limitation context" style={{ background: 'rgba(31, 40, 51, 0.46)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '12px' }}>
            <h4 style={{ color: '#fff', fontSize: '13px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Limitation context</h4>
            <ul style={{ color: '#c5c6c7', fontSize: '12px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
              {limitationContext.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <section aria-label="Compare Attempts next step" style={{ background: 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.24)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Next step: Compare Attempts</h3>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
            Continue to Compare Attempts to inspect supplied values with source and limitation context.
          </p>
        </div>
        <Link href="/mission-control/compare" style={{ justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', border: '1px solid rgba(102, 252, 241, 0.6)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
          Compare Attempts
        </Link>
      </section>
    </section>
  );
}
