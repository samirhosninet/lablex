import Link from 'next/link';

const snapshotItems = [
  { label: 'Challenge reference', value: 'External data challenge: response quality review' },
  { label: 'External environment', value: 'User-operated evaluation workspace outside LabLex' },
  { label: 'Actor label', value: 'Mission operator' },
  { label: 'Neutral status', value: 'Attempted' }
];

const sequenceEvents = [
  {
    event: 'Event 1',
    title: 'External context established',
    body: 'The mission operator prepared the challenge in their own environment and captured context before returning.',
    evidence: 'Environment notes',
    limitation: 'Tool versions and settings need clearer source detail.'
  },
  {
    event: 'Event 2',
    title: 'Observed output collected',
    body: 'Returned material includes model output text and a short observation about behavior during the external attempt.',
    evidence: 'Model output excerpt',
    limitation: 'The prompt variant should be documented beside the output.'
  },
  {
    event: 'Event 3',
    title: 'Supplied value recorded',
    body: 'The user supplied a result value with a source note and a limitation for later recorded-result handling.',
    evidence: 'Result value note',
    limitation: 'Comparison context is not ready until supporting evidence is organized.'
  }
];

const evidenceEvents = [
  {
    label: 'Model output excerpt',
    type: 'Text artifact',
    source: 'Copied from the external workspace by the mission operator',
    supports: 'Observed output collected',
    limitation: 'Prompt and sampling context need more detail.',
    linkedEvent: 'Event 2'
  },
  {
    label: 'Configuration note',
    type: 'Operator note',
    source: 'User-supplied environment description',
    supports: 'External context established',
    limitation: 'Runtime settings are summarized rather than exhaustively listed.',
    linkedEvent: 'Event 1'
  },
  {
    label: 'Result value note',
    type: 'Supplied value',
    source: 'User-entered result reference from the external attempt',
    supports: 'Supplied value recorded',
    limitation: 'Needs source context before comparison.',
    linkedEvent: 'Event 3'
  }
];

const missingItems = [
  'Which source description is incomplete?',
  'Which supplied value needs more context?',
  'Which event lacks supporting evidence?',
  'Which limitation should be recorded before comparison?'
];

const inspectionQuestions = [
  'What does this evidence directly support?',
  'Which event lacks sufficient context?',
  'Which limitation should be recorded?',
  'What needs to be organized before comparison?'
];

export default function AttemptTheaterPanel() {
  return (
    <section aria-labelledby="attempt-review-title" style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h2 id="attempt-review-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>Attempt Review - Review What Happened</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Review the sequence of events as they unfolded externally, using only supplied evidence and static context.
        </p>
      </div>

      <section aria-label="Attempt Review boundary reminder" style={{ background: 'rgba(102, 252, 241, 0.1)', border: '1px solid rgba(102, 252, 241, 0.28)', borderRadius: '8px', padding: '18px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>LabLex did not execute this attempt. LabLex reviews supplied and returned evidence only; it does not verify, judge, score, replay, certify, or run the external attempt.</p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(260px, 0.65fr)', gap: '16px', alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: '16px' }}>
          <section aria-labelledby="mission-snapshot-title" style={{ background: 'rgba(31, 40, 51, 0.5)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '18px' }}>
            <h3 id="mission-snapshot-title" style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 14px 0', fontWeight: 700 }}>Mission Snapshot</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
              {snapshotItems.map((item) => (
                <div key={item.label} style={{ background: 'rgba(11, 12, 16, 0.44)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>{item.label}</div>
                  <div style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6' }}>{item.value}</div>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="external-context-title" style={{ background: 'rgba(11, 12, 16, 0.62)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '8px', padding: '18px' }}>
            <h3 id="external-context-title" style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 10px 0', fontWeight: 700 }}>External Context</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
              The attempt happened in a user-operated environment. LabLex is organizing the returned references into a readable mission review without claiming ownership of the external work.
            </p>
          </section>

          <section aria-labelledby="event-sequence-title" style={{ background: 'rgba(31, 40, 51, 0.5)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '18px' }}>
            <h3 id="event-sequence-title" style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 14px 0', fontWeight: 700 }}>Event Sequence</h3>
            <div style={{ display: 'grid', gap: '12px' }}>
              {sequenceEvents.map((item) => (
                <article key={item.event} style={{ display: 'grid', gridTemplateColumns: '88px minmax(0, 1fr)', gap: '12px', background: 'rgba(11, 12, 16, 0.44)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '14px' }}>
                  <div style={{ color: '#66fcf1', fontSize: '12px', fontWeight: 700 }}>{item.event}</div>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <h4 style={{ color: '#fff', fontSize: '14px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>{item.title}</h4>
                    <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>{item.body}</p>
                    <p style={{ color: '#9ba5a6', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>Evidence reference: {item.evidence}. Limitation: {item.limitation}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="evidence-linked-events-title" style={{ background: 'rgba(31, 40, 51, 0.5)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '18px' }}>
            <h3 id="evidence-linked-events-title" style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 14px 0', fontWeight: 700 }}>Evidence-Linked Events</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '12px' }}>
              {evidenceEvents.map((item) => (
                <article key={item.label} style={{ background: 'rgba(11, 12, 16, 0.44)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '14px', display: 'grid', gap: '8px' }}>
                  <h4 style={{ color: '#fff', fontSize: '14px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>{item.label}</h4>
                  <p style={{ color: '#66fcf1', fontSize: '12px', lineHeight: '1.5', margin: 0 }}>{item.type}</p>
                  <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>Source: {item.source}</p>
                  <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>What it supports: {item.supports}</p>
                  <p style={{ color: '#9ba5a6', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>Linked event: {item.linkedEvent}. Limitation: {item.limitation}</p>
                </article>
              ))}
            </div>
          </section>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <section aria-labelledby="missing-evidence-title" style={{ background: 'rgba(11, 12, 16, 0.62)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '8px', padding: '18px' }}>
              <h3 id="missing-evidence-title" style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 12px 0', fontWeight: 700 }}>Missing / Unclear Evidence</h3>
              <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
                {missingItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="inspection-questions-title" style={{ background: 'rgba(11, 12, 16, 0.62)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '8px', padding: '18px' }}>
              <h3 id="inspection-questions-title" style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 12px 0', fontWeight: 700 }}>Inspection Questions</h3>
              <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
                {inspectionQuestions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <aside aria-label="Returned evidence references" style={{ background: 'rgba(11, 12, 16, 0.72)', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Returned Evidence References</h3>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
            Evidence Organization is the next organization step. Attempt Review reviews returned evidence references only.
          </p>
          {evidenceEvents.map((item) => (
            <article key={`side-${item.label}`} style={{ background: 'rgba(31, 40, 51, 0.48)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '12px' }}>
              <h4 style={{ color: '#fff', fontSize: '13px', lineHeight: 1.4, margin: '0 0 6px 0', fontWeight: 700 }}>{item.label}</h4>
              <p style={{ color: '#9ba5a6', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>{item.type} tied to {item.linkedEvent}</p>
            </article>
          ))}
        </aside>
      </div>

      <section aria-label="Evidence Organization path" style={{ background: 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.2)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Organize the returned references</h3>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
            Continue to Evidence Organization to organize these references into a structured evidence record.
          </p>
        </div>
        <Link href="/mission-control/evidence-backpack" style={{ justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
          Organize Evidence
        </Link>
      </section>
    </section>
  );
}
