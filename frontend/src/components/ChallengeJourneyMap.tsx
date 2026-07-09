const journeyPhases = [
  {
    phase: 'Phase 1',
    title: 'Brief the Mission',
    steps: ['Choose Your Challenge', 'Mission Brief']
  },
  {
    phase: 'Phase 2',
    title: 'Go to the Field',
    steps: ['Try Outside LabLex', 'Return With Evidence']
  },
  {
    phase: 'Phase 3',
    title: 'Reconstruct the Attempt',
    steps: ['Attempt Theater', 'Evidence Backpack']
  },
  {
    phase: 'Phase 4',
    title: 'Record and Compare',
    steps: ['Recorded Result', 'Compare Attempts']
  },
  {
    phase: 'Phase 5',
    title: 'Debrief and Continue',
    steps: ['Mission Debrief', 'Governance Trail', 'Next Mission']
  }
];

const journeySteps = journeyPhases.flatMap((phase) => phase.steps);

const neutralStepLabels: Record<string, string> = {
  'Choose Your Challenge': 'Choose Review Item',
  'Mission Brief': 'Review Context',
  'Try Outside LabLex': 'External Attempt',
  'Return With Evidence': 'Evidence Return',
  'Attempt Theater': 'Attempt Review',
  'Evidence Backpack': 'Evidence Organization',
  'Recorded Result': 'Recorded Outcome',
  'Compare Attempts': 'Comparison Review',
  'Mission Debrief': 'Review Summary',
  'Next Mission': 'Next Review'
};

const neutralPhaseTitles: Record<string, string> = {
  'Brief the Mission': 'Review Context',
  'Go to the Field': 'External Attempt',
  'Reconstruct the Attempt': 'Attempt Review',
  'Record and Compare': 'Recorded Outcome',
  'Debrief and Continue': 'Review Summary'
};

const displayPhaseLabel = (phaseIndex: number) => `Review Step Group ${phaseIndex + 1}`;

interface ChallengeJourneyMapProps {
  activeStep?: 'Choose Your Challenge' | 'Mission Brief' | 'Try Outside LabLex' | 'Return With Evidence' | 'Attempt Theater' | 'Evidence Backpack' | 'Recorded Result' | 'Compare Attempts' | 'Mission Debrief' | 'Governance Trail' | 'Next Mission';
  neutralLabels?: boolean;
}

export default function ChallengeJourneyMap({ activeStep }: ChallengeJourneyMapProps) {
  const activeIndex = activeStep ? journeySteps.indexOf(activeStep) : -1;
  const title = 'Review Steps';
  const description = 'Follow the Review Console Steps from review context through evidence-bound governance records.';

  const displayPhaseTitle = (titleValue: string) => neutralPhaseTitles[titleValue] || titleValue;
  const displayStepLabel = (stepValue: string) => neutralStepLabels[stepValue] || stepValue;

  return (
    <section aria-labelledby="challenge-journey-title" style={{ display: 'grid', gap: '14px' }}>
      <div>
        <h2 id="challenge-journey-title" style={{ color: '#fff', fontSize: '22px', margin: '0 0 8px 0', fontWeight: 600 }}>{title}</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          {description}
        </p>
      </div>

      <div style={{ display: 'grid', gap: '12px' }}>
        {journeyPhases.map((phase, phaseIndex) => {
          const phaseActive = phase.steps.some((step) => step === activeStep);
          const phaseLabel = displayPhaseLabel(phaseIndex);
          return (
            <section key={phase.title} aria-label={`${phaseLabel} - ${displayPhaseTitle(phase.title)}`} style={{ background: phaseActive ? 'rgba(102, 252, 241, 0.08)' : 'rgba(31, 40, 51, 0.34)', border: phaseActive ? '1px solid rgba(102, 252, 241, 0.28)' : '1px solid rgba(102, 252, 241, 0.1)', borderRadius: '8px', padding: '14px', display: 'grid', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{phaseLabel}</span>
                <span style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>{displayPhaseTitle(phase.title)}</span>
              </div>
              <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                {phase.steps.map((step) => {
                  const stepIndex = journeySteps.indexOf(step);
                  const isActive = step === activeStep;
                  const isVisited = activeIndex > -1 && stepIndex < activeIndex;
                  const isFuture = activeIndex > -1 && stepIndex > activeIndex;
                  return (
                    <li key={step} aria-current={isActive ? 'step' : undefined} style={{ minHeight: '82px', display: 'grid', gridTemplateColumns: '34px minmax(0, 1fr)', gap: '10px', alignItems: 'start', background: isActive ? 'rgba(102, 252, 241, 0.14)' : isVisited ? 'rgba(197, 198, 199, 0.1)' : 'rgba(11, 12, 16, 0.34)', border: isActive ? '1px solid rgba(102, 252, 241, 0.48)' : '1px solid rgba(102, 252, 241, 0.12)', borderRadius: '8px', padding: '12px', opacity: isFuture ? 0.62 : 1 }}>
                      <span aria-hidden="true" style={{ width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isActive ? 'rgba(102, 252, 241, 0.18)' : 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.22)', borderRadius: '8px', color: '#66fcf1', fontSize: '12px', fontWeight: 700 }}>
                        {stepIndex + 1}
                      </span>
                      <span style={{ display: 'grid', gap: '4px' }}>
                        <span style={{ color: '#fff', fontSize: '14px', lineHeight: '1.45', fontWeight: 600 }}>{displayStepLabel(step)}</span>
                        {isVisited && <span style={{ color: '#9ba5a6', fontSize: '11px', lineHeight: '1.4' }}>Visited</span>}
                        {isFuture && <span style={{ color: '#7c8586', fontSize: '11px', lineHeight: '1.4' }}>Future step</span>}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </section>
  );
}
