import AttemptTheaterPanel from '../../components/AttemptTheaterPanel';
import ChallengeJourneyMap from '../../components/ChallengeJourneyMap';
import JourneyBoundaryBanner from '../../components/JourneyBoundaryBanner';
import Layout from '../../components/Layout';

export default function AttemptTheaterPage() {
  return (
    <Layout activeTab="mission-control">
      <div style={{ display: 'grid', gap: '24px' }}>
        <section style={{ background: 'linear-gradient(135deg, rgba(31,40,51,0.88), rgba(11,12,16,0.94))', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '8px', padding: '30px', boxShadow: '0 18px 54px rgba(0,0,0,0.22)' }}>
          <div style={{ display: 'grid', gap: '18px', maxWidth: '940px' }}>
            <div>
              <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Phase 3 - Attempt Review</div>
              <h1 style={{ color: '#fff', fontSize: '32px', lineHeight: 1.15, margin: '0 0 12px 0', fontWeight: 700 }}>Attempt Review</h1>
              <p style={{ color: '#c5c6c7', fontSize: '14px', lineHeight: '1.7', margin: 0 }}>
                Review the sequence of events as they unfolded externally.
              </p>
            </div>
            <JourneyBoundaryBanner />
          </div>
        </section>

        <ChallengeJourneyMap activeStep="Attempt Theater" />
        <AttemptTheaterPanel />
      </div>
    </Layout>
  );
}
