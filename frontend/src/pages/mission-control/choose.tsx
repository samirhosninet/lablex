import ChallengeJourneyMap from '../../components/ChallengeJourneyMap';
import ChallengeSelectionPanel from '../../components/ChallengeSelectionPanel';
import JourneyBoundaryBanner from '../../components/JourneyBoundaryBanner';
import Layout from '../../components/Layout';

export default function ChooseChallengePage() {
  return (
    <Layout activeTab="mission-control">
      <div style={{ display: 'grid', gap: '24px' }}>
        <section style={{ background: 'linear-gradient(135deg, rgba(31,40,51,0.88), rgba(11,12,16,0.94))', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '8px', padding: '30px', boxShadow: '0 18px 54px rgba(0,0,0,0.22)' }}>
          <div style={{ display: 'grid', gap: '18px', maxWidth: '940px' }}>
            <div>
              <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Review Console</div>
              <h1 style={{ color: '#fff', fontSize: '32px', lineHeight: 1.15, margin: '0 0 12px 0', fontWeight: 700 }}>Choose Your Challenge</h1>
              <p style={{ color: '#c5c6c7', fontSize: '14px', lineHeight: '1.7', margin: 0 }}>
                Select an external challenge path. LabLex guides the workflow and records supplied evidence.
              </p>
            </div>
            <JourneyBoundaryBanner />
          </div>
        </section>

        <ChallengeJourneyMap activeStep="Choose Your Challenge" />
        <ChallengeSelectionPanel />
      </div>
    </Layout>
  );
}