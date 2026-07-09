import Link from 'next/link';

const attemptedMission = [
  {
    label: 'Mission objective',
    detail: 'Attempt an external challenge and return with supplied evidence, context, and limitation notes.'
  },
  {
    label: 'External attempt summary',
    detail: 'Two operator-labeled attempts were described with supplied outcome values and source references.'
  },
  {
    label: 'LabLex role',
    detail: 'LabLex keeps the debrief descriptive and tied to the evidence supplied by the operator.'
  }
];

const suppliedEvidence = [
  'Model output excerpts returned from the external workspace.',
  'Configuration and environment notes supplied by the operator.',
  'Result value notes and barrier notes attached to the attempt record.'
];

const recordedResult = [
  'Attempt Alpha: attempted status with supplied value 42.6 units.',
  'Attempt Beta: partial status with supplied value 39.8 units.',
  'Values remain user-supplied and source-bound inside this static debrief.'
];

const comparisonContext = [
  'Attempts were placed side by side by supplied value, evidence source coverage, limitation context, and external environment context.',
  'Differences remain descriptive and are shown with source and limitation context.',
  'Comparable caveats remain visible where source detail or environment detail differs.'
];

const limitations = [
  'Prompt variant details are summarized rather than fully enumerated.',
  'External environment details are based on operator notes.',
  'Barrier notes limit direct interpretation of Attempt Beta.'
];

const evidenceGaps = [
  'Raw prompt variant source needs clearer reference detail.',
  'Runtime setting detail is less complete for the second attempt.',
  'Some source references describe context without a full artifact trail.'
];

const carryForwardQuestions = [
  'Which evidence reference should be clarified before governance review?',
  'Which limitation should remain attached to future summaries?',
  'Which comparison caveat needs to travel with the mission record?'
];

export default function MissionDebriefPanel() {
  return (
    <section aria-labelledby="mission-debrief-panel-title" style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h2 id="mission-debrief-panel-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>Mission Debrief</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Evidence-bound explanation of what was attempted, what was supplied, and what questions should carry forward.
        </p>
      </div>

      <section aria-label="Mission Debrief boundary reminder" style={{ background: 'rgba(102, 252, 241, 0.1)', border: '1px solid rgba(102, 252, 241, 0.28)', borderRadius: '8px', padding: '18px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>
          Evidence-bound debrief. No judgment.
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(260px, 0.65fr)', gap: '16px', alignItems: 'start' }}>
        <section aria-label="Mission Debrief primary recaps" style={{ display: 'grid', gap: '16px' }}>
          <section aria-label="Attempted mission summary" style={{ background: 'rgba(31, 40, 51, 0.52)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
            <div>
              <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Attempted mission summary</h3>
              <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
                The mission record describes the external attempt and the LabLex-side evidence trail.
              </p>
            </div>
            <dl style={{ display: 'grid', gap: '10px', margin: 0 }}>
              {attemptedMission.map((item) => (
                <div key={item.label}>
                  <dt style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{item.label}</dt>
                  <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{item.detail}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-label="Supplied evidence recap" style={{ background: 'rgba(31, 40, 51, 0.52)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Supplied evidence recap</h3>
            <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
              {suppliedEvidence.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section aria-label="Recorded result recap" style={{ background: 'rgba(31, 40, 51, 0.52)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Recorded result recap</h3>
            <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
              {recordedResult.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section aria-label="Comparison context recap" style={{ background: 'rgba(31, 40, 51, 0.52)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Comparison context recap</h3>
            <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
              {comparisonContext.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </section>

        <aside aria-label="Mission Debrief carry-forward notes" style={{ background: 'rgba(11, 12, 16, 0.72)', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '14px' }}>
          <section aria-label="Limitations / caveats section" style={{ display: 'grid', gap: '8px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Limitations / caveats</h3>
            <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
              {limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section aria-label="Evidence gaps section" style={{ display: 'grid', gap: '8px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Evidence gaps</h3>
            <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
              {evidenceGaps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section aria-label="Carry forward questions section" style={{ display: 'grid', gap: '8px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Carry forward questions</h3>
            <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
              {carryForwardQuestions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <section aria-label="Governance Trail next step" style={{ background: 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.24)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Governance Trail preview</h3>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
            Continue to the Governance Trail to view LabLex-controlled recorded events and traceability context.
          </p>
        </div>
        <Link href="/mission-control/governance-trail" style={{ justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', border: '1px solid rgba(102, 252, 241, 0.6)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
          Continue to Governance Trail
        </Link>
      </section>
    </section>
  );
}
