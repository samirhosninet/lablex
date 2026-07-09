const briefSections = [
  {
    title: 'Mission objective',
    body: 'Prepare for an external challenge attempt with a clear purpose, evidence expectations, and a return path.'
  },
  {
    title: 'Selected challenge summary',
    body: 'A challenge path has been selected for briefing. Treat it as a mission guide, not a hosted task.'
  },
  {
    title: 'What you will try externally',
    body: 'You will complete the attempt in your own environment using the tools, context, and references you control.'
  },
  {
    title: 'Evidence to bring back',
    body: 'Bring back attempt notes, supplied outcome values, source evidence references, and limitation notes.'
  },
  {
    title: 'External-first boundary reminder',
    body: 'LabLex does not run your challenge. You run it in your environment.'
  },
  {
    title: 'Outcome handling note',
    body: 'LabLex records; it does not score. Outcome handling: recorded only.'
  }
];

export default function MissionBriefPanel() {
  return (
    <section aria-labelledby="mission-brief-panel-title" style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h2 id="mission-brief-panel-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>Pre-Attempt Briefing</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Review what will be attempted outside LabLex and what evidence should return.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '14px' }}>
        {briefSections.map((section) => (
          <article key={section.title} style={{ background: 'rgba(31, 40, 51, 0.48)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '18px', minHeight: '150px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 10px 0', fontWeight: 700 }}>{section.title}</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>{section.body}</p>
          </article>
        ))}
      </div>

      <section aria-label="Brief outcome boundary" style={{ background: 'rgba(11, 12, 16, 0.66)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '8px', padding: '18px', display: 'grid', gap: '8px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>LabLex records; it does not score.</p>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>Outcome handling: recorded only.</p>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>LabLex does not run your challenge.</p>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>You run it in your environment.</p>
      </section>

      <button type="button" disabled aria-disabled="true" style={{ justifySelf: 'start', color: '#7c8586', background: 'rgba(197, 198, 199, 0.12)', border: '1px solid rgba(197, 198, 199, 0.22)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, cursor: 'not-allowed' }}>
        Continue to Try Outside LabLex
      </button>
    </section>
  );
}