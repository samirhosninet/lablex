import Link from 'next/link';

const evidenceChecklist = [
  'Model outputs',
  'Logs or traces',
  'Screenshots or recordings',
  'Configuration notes',
  'Result values',
  'Observations',
  'Limitations'
];

const referenceCards = [
  {
    title: 'Source reference',
    body: 'Name the supplied material or location in safe reader-facing terms.'
  },
  {
    title: 'Observed result value',
    body: 'Record values as supplied by the external attempt, with context beside them.'
  },
  {
    title: 'Supporting observation',
    body: 'Capture what you saw, what changed, and what still needs context.'
  }
];

export default function EvidenceReturnPanel() {
  return (
    <section aria-labelledby="evidence-return-title" style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h2 id="evidence-return-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>Evidence Checklist</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Bring back evidence from the external attempt and describe the context that makes it understandable.
        </p>
      </div>

      <section aria-label="Evidence return boundary" style={{ background: 'rgba(11, 12, 16, 0.66)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '8px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>Evidence returns to LabLex.</p>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>LabLex records supplied evidence only.</p>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>Evidence is not automatically verified by LabLex.</p>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>Context and limitations matter.</p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
        {referenceCards.map((card) => (
          <article key={card.title} style={{ background: 'rgba(31, 40, 51, 0.48)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '18px', minHeight: '136px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 10px 0', fontWeight: 700 }}>{card.title}</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>{card.body}</p>
          </article>
        ))}
      </div>

      <article style={{ background: 'rgba(31, 40, 51, 0.48)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '18px' }}>
        <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 12px 0', fontWeight: 700 }}>Evidence categories</h3>
        <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
          {evidenceChecklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </article>

      <article style={{ background: 'rgba(11, 12, 16, 0.66)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '8px', padding: '18px' }}>
        <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 10px 0', fontWeight: 700 }}>Context / limitation note area</h3>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Note what the evidence shows, what it does not show, and any external condition that limited the attempt.
        </p>
      </article>

      <section aria-label="Attempt Theater handoff" style={{ background: 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.2)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '12px' }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Next step: Attempt Theater</h3>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
            Continue to a descriptive review room where returned evidence references are connected to external attempt moments.
          </p>
        </div>
        <Link href="/mission-control/attempt-theater" style={{ justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
          Continue to Attempt Theater
        </Link>
      </section>
    </section>
  );
}
