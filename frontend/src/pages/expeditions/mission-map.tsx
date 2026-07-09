import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';

type MissionStatus = 'ready' | 'blocked' | 'available' | 'future' | 'saved';

interface MissionCardConfig {
  title: string;
  description: string;
  status: MissionStatus;
  relatedObject: string;
  actionLabel: string;
  href?: string;
  stateCopy: string;
}

const statusStyles: Record<MissionStatus, { color: string; border: string; background: string }> = {
  ready: { color: '#34c759', border: 'rgba(52, 199, 89, 0.34)', background: 'rgba(52, 199, 89, 0.1)' },
  blocked: { color: '#ffc107', border: 'rgba(255, 193, 7, 0.34)', background: 'rgba(255, 193, 7, 0.1)' },
  available: { color: '#66fcf1', border: 'rgba(102, 252, 241, 0.32)', background: 'rgba(102, 252, 241, 0.08)' },
  future: { color: '#888', border: 'rgba(255, 255, 255, 0.12)', background: 'rgba(255, 255, 255, 0.04)' },
  saved: { color: '#c5c6c7', border: 'rgba(197, 198, 199, 0.2)', background: 'rgba(197, 198, 199, 0.06)' }
};

function compactRef(value: string | null) {
  if (!value) return null;
  return value.length > 14 ? `${value.slice(0, 6)}...${value.slice(-6)}` : value;
}

function MissionCard({ mission, index }: { mission: MissionCardConfig; index: number }) {
  const style = statusStyles[mission.status];
  const content = (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start', marginBottom: '14px' }}>
        <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Mission {index + 1}</div>
        <div style={{ color: style.color, background: style.background, border: `1px solid ${style.border}`, borderRadius: '999px', padding: '4px 10px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>{mission.status}</div>
      </div>
      <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 8px 0', fontWeight: 600 }}>{mission.title}</h2>
      <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: '0 0 16px 0' }}>{mission.description}</p>
      <div style={{ display: 'grid', gap: '10px', color: '#c5c6c7', fontSize: '12px', lineHeight: '1.55' }}>
        <div><span style={{ color: '#888' }}>Related LabLex object: </span><strong style={{ color: '#fff' }}>{mission.relatedObject}</strong></div>
        <div><span style={{ color: '#888' }}>Safe next action: </span><strong style={{ color: '#fff' }}>{mission.actionLabel}</strong></div>
        <div style={{ color: style.color }}>{mission.stateCopy}</div>
      </div>
    </>
  );

  const shellStyle = {
    background: 'rgba(31, 40, 51, 0.45)',
    border: `1px solid ${style.border}`,
    borderRadius: '8px',
    padding: '20px',
    minHeight: '250px',
    textDecoration: 'none',
    display: 'block'
  };

  if (mission.href) {
    return <Link href={mission.href} style={shellStyle}>{content}</Link>;
  }

  return <section style={shellStyle}>{content}</section>;
}

export default function MissionMapPage() {
  const router = useRouter();
  const arenaId = typeof router.query.arenaId === 'string' ? router.query.arenaId : null;
  const sessionId = typeof router.query.sessionId === 'string' ? router.query.sessionId : null;
  const evidenceAvailable = router.query.evidence === 'available';
  const arenaRef = compactRef(arenaId);
  const sessionRef = compactRef(sessionId);
  const readinessHref = arenaId ? `/runs/arena/readiness?arenaId=${encodeURIComponent(arenaId)}` : '/runs/arena/select';
  const sessionHref = arenaId ? `/runs/create?arenaId=${encodeURIComponent(arenaId)}` : '/runs/create';

  const missions: MissionCardConfig[] = [
    {
      title: 'Understand the Challenge',
      description: arenaRef ? `Continue with Arena Record ${arenaRef} and keep the challenge context clear.` : 'Choose the external challenge context LabLex will help you organize.',
      status: arenaRef ? 'saved' : 'available',
      relatedObject: 'Arena Record',
      actionLabel: arenaRef ? 'Continue with Arena Record' : 'Choose Challenge Context',
      href: '/runs/arena/select',
      stateCopy: arenaRef ? 'Progress saved.' : 'You can continue when ready.'
    },
    {
      title: 'Prepare Your Attempt',
      description: 'Review readiness and create the LabLex session context that will organize evidence and recorded states.',
      status: arenaRef ? 'ready' : 'blocked',
      relatedObject: 'Readiness Check + Session Shell',
      actionLabel: arenaRef ? 'Check Readiness' : 'Choose Challenge Context first',
      href: readinessHref,
      stateCopy: arenaRef ? 'You can continue when ready.' : 'This mission is blocked until required context is ready.'
    },
    {
      title: 'Capture Evidence',
      description: 'Use Evidence Backpack for user-supplied references, notes, recorded states, limitations, and governance history.',
      status: evidenceAvailable ? 'saved' : 'blocked',
      relatedObject: 'Evidence Records / Evidence Backpack',
      actionLabel: 'Open Evidence Backpack',
      href: '/expeditions/evidence-backpack',
      stateCopy: evidenceAvailable ? 'Progress saved.' : 'This mission is blocked until you add evidence.'
    },
    {
      title: 'Record What Happened',
      description: sessionRef ? `Use Session Shell ${sessionRef} to keep recorded values evidence-bound.` : 'Record values only after session context and evidence are available.',
      status: sessionRef && evidenceAvailable ? 'available' : 'blocked',
      relatedObject: 'Recorded Result / Normalized Results',
      actionLabel: 'Open Recorded Result',
      href: '/expeditions/recorded-result',
      stateCopy: sessionRef && evidenceAvailable ? 'This step uses recorded values only.' : 'Evidence is missing for this step.'
    },
    {
      title: 'Compare Recorded Values',
      description: 'Compare evidence-bound recorded values with limitations, missing evidence, and normalization context visible.',
      status: evidenceAvailable ? 'available' : 'future',
      relatedObject: 'Evidence-Bound Comparison',
      actionLabel: 'Open Recorded Value Comparison',
      href: '/comparisons/arena',
      stateCopy: 'This step uses recorded values only.'
    },
    {
      title: 'Create Expedition Report',
      description: 'Prepare an evidence-bound summary when context, supplied evidence, recorded values, limitations, and history are available.',
      status: sessionRef && evidenceAvailable ? 'available' : 'future',
      relatedObject: 'Evidence-Bound Report',
      actionLabel: 'Open Expedition Report',
      href: '/expeditions/report',
      stateCopy: 'This step summarizes supplied evidence and governance history.'
    },
    {
      title: 'Review Governance Trail',
      description: 'Review safe lifecycle history for the journey without exposing internal storage details or raw identifiers.',
      status: 'available',
      relatedObject: 'Governance Log',
      actionLabel: 'Open Governance Trail',
      href: '/audit',
      stateCopy: 'Progress saved.'
    }
  ];

  return (
    <Layout activeTab="expedition">
      <div style={{ display: 'grid', gap: '24px' }}>
        <section style={{ background: 'linear-gradient(135deg, rgba(31,40,51,0.88), rgba(11,12,16,0.94))', border: '1px solid rgba(69, 243, 255, 0.18)', borderRadius: '8px', padding: '30px', boxShadow: '0 18px 54px rgba(0,0,0,0.22)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: '900px' }}>
              <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Expedition Mode</div>
              <h1 style={{ color: '#fff', fontSize: '30px', lineHeight: 1.15, margin: '0 0 12px 0', fontWeight: 700 }}>Mission Map</h1>
              <p style={{ color: '#c5c6c7', fontSize: '14px', lineHeight: '1.7', margin: '0 0 12px 0' }}>External execution remains outside LabLex.</p>
              <p style={{ color: '#aaa', fontSize: '14px', lineHeight: '1.7', margin: 0 }}>
                Mission Map guides your journey. It does not {'run'} {'bench'}{'marks'}, submit to {'plat'}{'forms'}, verify {'sco'}{'res'}, judge {'mod'}{'els'}, or determine {'win'}{'ners'}.
              </p>
            </div>
            <Link href="/expeditions/start" className="btn-primary" style={{ width: '180px', marginTop: 0, textAlign: 'center', textDecoration: 'none', display: 'inline-block', background: '#1f2833', color: '#66fcf1' }}>
              Start Expedition
            </Link>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(285px, 1fr))', gap: '16px' }}>
          {missions.map((mission, index) => <MissionCard key={mission.title} mission={mission} index={index} />)}
        </section>
      </div>
    </Layout>
  );
}
