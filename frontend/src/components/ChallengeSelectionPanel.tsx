import Link from 'next/link';

const challengeTypes = [
  'All',
  'Games & Arenas',
  'Coding Tasks',
  'Custom',
  'External data challenge',
  'External benchmark-style challenge',
  'Manual challenge draft'
];

const challengeCards = [
  {
    name: 'Puzzle Arena Expedition',
    type: 'Games & Arenas',
    description: 'Explore a reasoning challenge path, prepare the attempt, and bring back the evidence trail.',
    evidence: 'Attempt notes, result snapshot, and limitation notes.',
    reminder: 'Work happens in your own environment before evidence returns.'
  },
  {
    name: 'Code Repair Mission',
    type: 'Coding Tasks',
    description: 'Take a focused coding task outside LabLex, then record what was supplied by the attempt.',
    evidence: 'Task prompt, changed-file summary, observed output, and barrier notes.',
    reminder: 'LabLex guides the journey and records evidence after the external attempt.'
  },
  {
    name: 'Dataset Trail Review',
    type: 'External data challenge',
    description: 'Follow a data-oriented challenge path and return with context that can be recorded.',
    evidence: 'Input description, run notes from your environment, and supplied outcome values.',
    reminder: 'No platform connection is implied; the path remains user-supplied.'
  }
];

export default function ChallengeSelectionPanel() {
  return (
    <section aria-labelledby="challenge-selection-title" style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h2 id="challenge-selection-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>Challenge Paths</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Select an external challenge path. LabLex guides the workflow and records supplied evidence.
        </p>
      </div>

      <div aria-label="Safe challenge type labels" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {challengeTypes.map((type) => (
          <span key={type} style={{ color: '#c5c6c7', background: type === 'All' ? 'rgba(102, 252, 241, 0.14)' : 'rgba(31, 40, 51, 0.58)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '8px', padding: '8px 10px', fontSize: '12px', fontWeight: 600 }}>
            {type}
          </span>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
        {challengeCards.map((challenge) => (
          <article key={challenge.name} style={{ display: 'grid', gap: '14px', background: 'rgba(31, 40, 51, 0.48)', border: '1px solid rgba(102, 252, 241, 0.14)', borderRadius: '8px', padding: '18px', minHeight: '300px' }}>
            <div>
              <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>{challenge.type}</div>
              <h3 style={{ color: '#fff', fontSize: '18px', lineHeight: 1.35, margin: '0 0 10px 0', fontWeight: 700 }}>{challenge.name}</h3>
              <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>{challenge.description}</p>
            </div>
            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>Evidence expected</div>
              <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{challenge.evidence}</p>
              <p style={{ color: '#c5c6c7', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>{challenge.reminder}</p>
            </div>
            <Link href="/mission-control/brief" style={{ alignSelf: 'end', justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
              Continue to Mission Brief
            </Link>
          </article>
        ))}

        <article style={{ display: 'grid', gap: '14px', background: 'rgba(11, 12, 16, 0.66)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '8px', padding: '18px', minHeight: '300px' }}>
          <div>
            <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Custom</div>
            <h3 style={{ color: '#fff', fontSize: '18px', lineHeight: 1.35, margin: '0 0 10px 0', fontWeight: 700 }}>Manual Challenge Draft</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
              Start with a user-defined mission note when the challenge is not already represented by a prepared path.
            </p>
          </div>
          <div style={{ display: 'grid', gap: '10px' }}>
            <div style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>Evidence expected</div>
            <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>Challenge description, external attempt notes, supplied outcome, and known limitations.</p>
            <p style={{ color: '#c5c6c7', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>User-defined/manual. No platform integration implication.</p>
          </div>
          <Link href="/mission-control/brief" style={{ alignSelf: 'end', justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
            Continue to Mission Brief
          </Link>
        </article>
      </div>
    </section>
  );
}