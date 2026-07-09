const boundaries = [
  'Not an eval engine.',
  'Not a benchmark runner.',
  'Not an LM judge.',
  'Not a leaderboard.',
  'Not a certification body.'
];

export default function WhatLabLexIsNotPanel() {
  return (
    <section style={{ background: 'rgba(11, 12, 16, 0.68)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '22px' }}>
      <h2 style={{ color: '#fff', fontSize: '19px', margin: '0 0 14px 0', fontWeight: 600 }}>What LabLex Is NOT</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
        {boundaries.map((boundary) => (
          <div key={boundary} style={{ color: '#c5c6c7', background: 'rgba(31, 40, 51, 0.46)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '12px 14px', fontSize: '13px', lineHeight: '1.5' }}>
            {boundary}
          </div>
        ))}
      </div>
    </section>
  );
}
