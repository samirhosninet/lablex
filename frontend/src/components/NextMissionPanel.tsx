const currentMissionSummary = [
  {
    label: 'Mission question',
    detail: 'External challenge evidence was gathered, organized, recorded, compared, debriefed, and traced in Mission Control.'
  },
  {
    label: 'Evidence record basis',
    detail: 'The next choice should come from supplied evidence references, recorded limitations, and operator intent.'
  },
  {
    label: 'LabLex boundary',
    detail: 'LabLex keeps the continuation point descriptive and user-directed.'
  }
];

const evidencePrompts = [
  'Raw prompt variant source needs clearer reference detail.',
  'Runtime setting detail is less complete for the second attempt.',
  'Some source references describe context without a full artifact trail.',
  'A limitation note may need to travel with the next external evaluation question.'
];

const nextDirections = [
  {
    title: 'Continue with the same challenge',
    copy: 'Continue with the same challenge using a clearer evidence focus.'
  },
  {
    title: 'Open a follow-up mission',
    copy: 'Open a follow-up mission from a visible evidence gap.'
  },
  {
    title: 'Start a new challenge',
    copy: 'Start a new mission path.'
  },
  {
    title: 'Review before deciding',
    copy: 'Review the record before choosing your next mission.'
  }
];

export default function NextMissionPanel() {
  return (
    <section aria-labelledby="next-mission-panel-title" style={{ display: 'grid', gap: '20px' }}>
      <div style={{ display: 'grid', gap: '8px' }}>
        <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Next Mission Loop</div>
        <h2 id="next-mission-panel-title" style={{ color: '#fff', fontSize: '24px', lineHeight: 1.25, margin: 0, fontWeight: 700 }}>Choose the Next Evidence Question</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0, maxWidth: '820px' }}>
          Use the evidence record to choose the next external evaluation question.
        </p>
      </div>

      <section aria-label="Next Mission boundary reminder" style={{ background: 'linear-gradient(135deg, rgba(102, 252, 241, 0.1), rgba(31, 40, 51, 0.5))', border: '1px solid rgba(102, 252, 241, 0.26)', borderRadius: '10px', padding: '18px', display: 'grid', gap: '8px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>
          Your next move stays evidence-bound. LabLex records the journey; it does not score, rank, or certify it.
        </p>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          LabLex does not choose the next mission automatically. The operator decides whether the expedition continues, pauses, or changes direction.
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(280px, 0.75fr)', gap: '18px', alignItems: 'start' }}>
        <section aria-label="Evidence-bound current mission summary" style={{ background: 'rgba(31, 40, 51, 0.54)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '10px', padding: '18px', display: 'grid', gap: '14px' }}>
          <div>
            <h3 style={{ color: '#fff', fontSize: '17px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Evidence-bound current mission summary</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
              The prior mission record stays available as context for a controlled next move.
            </p>
          </div>
          <dl style={{ display: 'grid', gap: '12px', margin: 0 }}>
            {currentMissionSummary.map((item) => (
              <div key={item.label}>
                <dt style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{item.label}</dt>
                <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{item.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <aside aria-label="Visible evidence gaps and limitations" style={{ background: 'rgba(11, 12, 16, 0.72)', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '10px', padding: '18px', display: 'grid', gap: '12px' }}>
          <h3 style={{ color: '#fff', fontSize: '17px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Visible evidence gaps / limitations</h3>
          <p style={{ color: '#9ba5a6', fontSize: '12px', lineHeight: '1.7', margin: 0 }}>
            Neutral prompts only. These are not failure labels and do not require another mission.
          </p>
          <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
            {evidencePrompts.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>
      </div>

      <section aria-label="User-directed next direction options" style={{ display: 'grid', gap: '14px' }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '18px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>User-directed next direction options</h3>
          <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
            Choose the next external evaluation question, or stop here and return later.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          {nextDirections.map((direction) => (
            <article key={direction.title} style={{ background: 'rgba(31, 40, 51, 0.5)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '10px', padding: '16px', display: 'grid', gap: '8px' }}>
              <h4 style={{ color: '#fff', fontSize: '15px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>{direction.title}</h4>
              <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>{direction.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Stop or review option" style={{ background: 'rgba(197, 198, 199, 0.08)', border: '1px solid rgba(197, 198, 199, 0.2)', borderRadius: '10px', padding: '18px', display: 'grid', gap: '8px' }}>
        <h3 style={{ color: '#fff', fontSize: '17px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Stop / review before continuing</h3>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          You can stop here and return later. The mission record remains a professional closing point even if no next mission is selected.
        </p>
        <p style={{ color: '#9ba5a6', fontSize: '12px', lineHeight: '1.7', margin: 0 }}>
          Journey closure: the evidence expedition has a preserved record, and any continuation begins only when the user chooses the next inquiry.
        </p>
      </section>
    </section>
  );
}
