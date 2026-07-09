import Link from 'next/link';

const outsideChecklist = [
  'Open your own environment.',
  'Use your own tools.',
  'Complete the attempt externally.',
  'Capture outputs, notes, screenshots, logs, or result values.',
  'Come back to LabLex with evidence.'
];

const evidencePreview = [
  'Model outputs',
  'Logs or traces',
  'Screenshots or recordings',
  'Configuration notes',
  'Result values',
  'Observations',
  'Limitations'
];

export default function ExternalAttemptPanel() {
  return (
    <section aria-labelledby="external-attempt-title" style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h2 id="external-attempt-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>External Attempt Checklist</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Leave LabLex with a clear purpose, complete the attempt in your own environment, then return with supporting evidence.
        </p>
      </div>

      <section aria-label="External attempt boundary" style={{ background: 'rgba(11, 12, 16, 0.66)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '8px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>LabLex does not run your challenge.</p>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>You run it in your environment.</p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '14px' }}>
        <article style={{ background: 'rgba(31, 40, 51, 0.48)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '18px' }}>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 12px 0', fontWeight: 700 }}>What to do outside LabLex</h3>
          <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
            {outsideChecklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article style={{ background: 'rgba(31, 40, 51, 0.48)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '18px' }}>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 12px 0', fontWeight: 700 }}>What to bring back</h3>
          <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
            {evidencePreview.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>

      <section aria-label="Return path" style={{ background: 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.2)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Return path</h3>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
            When you have evidence from your external attempt, bring it back to the LabLex record.
          </p>
        </div>
        <Link href="/mission-control/return-with-evidence" style={{ justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
          I Have Evidence to Bring Back
        </Link>
      </section>
    </section>
  );
}
