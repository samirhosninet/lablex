import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';

type StepTone = 'active' | 'ready' | 'blocked' | 'future';

const toneStyles: Record<StepTone, { border: string; color: string; background: string }> = {
  active: { border: 'rgba(69, 243, 255, 0.38)', color: '#66fcf1', background: 'rgba(69, 243, 255, 0.08)' },
  ready: { border: 'rgba(52, 199, 89, 0.34)', color: '#34c759', background: 'rgba(52, 199, 89, 0.1)' },
  blocked: { border: 'rgba(255, 193, 7, 0.34)', color: '#ffc107', background: 'rgba(255, 193, 7, 0.1)' },
  future: { border: 'rgba(255, 255, 255, 0.12)', color: '#888', background: 'rgba(255, 255, 255, 0.04)' }
};

function compactRef(value: string | null) {
  if (!value) return null;
  return value.length > 14 ? `${value.slice(0, 6)}...${value.slice(-6)}` : value;
}

function StatusCard({ label, state, detail, tone }: { label: string; state: string; detail: string; tone: StepTone }) {
  const styles = toneStyles[tone];
  return (
    <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: `1px solid ${styles.border}`, borderRadius: '8px', padding: '20px', minHeight: '158px' }}>
      <div style={{ color: styles.color, background: styles.background, border: `1px solid ${styles.border}`, borderRadius: '999px', display: 'inline-flex', padding: '4px 10px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px' }}>{state}</div>
      <h2 style={{ color: '#fff', fontSize: '17px', margin: '0 0 8px 0', fontWeight: 600 }}>{label}</h2>
      <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{detail}</p>
    </section>
  );
}

function PathStep({ index, title, body, href, disabled = false }: { index: string; title: string; body: string; href?: string; disabled?: boolean }) {
  const content = (
    <div style={{ display: 'grid', gridTemplateColumns: '42px minmax(0, 1fr)', gap: '14px', alignItems: 'start', opacity: disabled ? 0.62 : 1 }}>
      <div style={{ width: '42px', height: '42px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: disabled ? 'rgba(255,255,255,0.05)' : 'rgba(69,243,255,0.12)', border: disabled ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(69,243,255,0.28)', color: disabled ? '#888' : '#66fcf1', fontWeight: 700 }}>{index}</div>
      <div>
        <h3 style={{ color: '#fff', margin: '0 0 6px 0', fontSize: '15px', fontWeight: 600 }}>{title}</h3>
        <p style={{ color: '#aaa', margin: 0, fontSize: '12px', lineHeight: '1.55' }}>{body}</p>
      </div>
    </div>
  );

  if (!href || disabled) {
    return <div style={{ background: 'rgba(31, 40, 51, 0.35)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '16px' }}>{content}</div>;
  }

  return (
    <Link href={href} style={{ display: 'block', textDecoration: 'none', background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69,243,255,0.14)', borderRadius: '8px', padding: '16px' }}>
      {content}
    </Link>
  );
}

export default function StartExpeditionPage() {
  const router = useRouter();
  const arenaId = typeof router.query.arenaId === 'string' ? router.query.arenaId : null;
  const sessionId = typeof router.query.sessionId === 'string' ? router.query.sessionId : null;
  const isReady = router.query.ready === 'true';
  const arenaRef = compactRef(arenaId);
  const sessionRef = compactRef(sessionId);
  const readinessHref = arenaId ? `/runs/arena/readiness?arenaId=${encodeURIComponent(arenaId)}` : '/runs/arena/select';
  const sessionHref = arenaId ? `/runs/create?arenaId=${encodeURIComponent(arenaId)}` : '/runs/create';

  return (
    <Layout activeTab="expedition">
      <div style={{ display: 'grid', gap: '24px' }}>
        <section style={{ background: 'linear-gradient(135deg, rgba(31,40,51,0.86), rgba(11,12,16,0.92))', border: '1px solid rgba(69, 243, 255, 0.18)', borderRadius: '8px', padding: '30px', boxShadow: '0 18px 54px rgba(0,0,0,0.22)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: '850px' }}>
              <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Expedition Mode</div>
              <h1 style={{ color: '#fff', fontSize: '30px', lineHeight: 1.15, margin: '0 0 12px 0', fontWeight: 700 }}>Start Expedition</h1>
              <p style={{ color: '#c5c6c7', fontSize: '14px', lineHeight: '1.7', margin: '0 0 12px 0' }}>External execution remains outside LabLex.</p>
              <p style={{ color: '#aaa', fontSize: '14px', lineHeight: '1.7', margin: 0 }}>
                Start an Expedition to organize an external challenge into a guided LabLex journey. LabLex helps you track context, evidence, recorded values, limitations, and governance history.
              </p>
            </div>
            <Link href="/runs/arena/select" className="btn-primary" style={{ width: '190px', marginTop: 0, textAlign: 'center', textDecoration: 'none', display: 'inline-block' }}>
              Choose Challenge Context
            </Link>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(320px, 0.85fr)', gap: '22px', alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: '14px' }}>
            <div style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px' }}>
              <h2 style={{ color: '#fff', fontSize: '19px', margin: '0 0 8px 0', fontWeight: 600 }}>Entry Flow</h2>
              <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>
                Choose an existing Arena Record or continue through Readiness Check before creating a Journey Session.
              </p>
            </div>

            <PathStep index="A" title="Start Expedition" body="Open a guided LabLex journey for an external challenge context." />
            <PathStep index="B" title="Choose Challenge Context" body={arenaRef ? `Arena Record selected: ${arenaRef}.` : 'No Arena Record selected. Choose or create one through the existing safe flow.'} href="/runs/arena/select" />
            <PathStep index="C" title="Check Readiness" body={arenaRef ? 'Review whether required context is ready before creating a Journey Session.' : 'Readiness required. Choose an Arena Record first.'} href={readinessHref} />
            <PathStep index="D" title="Create Journey Session" body={sessionRef ? `Session context available: ${sessionRef}. Progress saved.` : 'Create or continue a Session Shell when readiness and context are available.'} href={sessionHref} />
            <PathStep index="E" title="Mission Map" body="Mission Map unlocks after readiness and session context are available." href="/expeditions/mission-map" />
          </div>

          <aside style={{ display: 'grid', gap: '14px' }}>
            <StatusCard label="No Arena Record Selected" state={arenaRef ? 'Arena Record selected' : 'No Arena Record selected'} detail={arenaRef ? `Continue with Arena Record ${arenaRef}.` : 'This mission is blocked until required context is ready.'} tone={arenaRef ? 'ready' : 'blocked'} />
            <StatusCard label="Readiness Required" state={isReady ? 'Ready to create journey session' : 'Readiness required'} detail={isReady ? 'You can continue when ready.' : 'Check what is ready before you continue.'} tone={isReady ? 'ready' : 'active'} />
            <StatusCard label="Session Context" state={sessionRef ? 'Session context available' : 'Context missing'} detail={sessionRef ? 'Progress saved.' : 'Evidence is missing for this step.'} tone={sessionRef ? 'ready' : 'blocked'} />

            <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '20px' }}>
              <h2 style={{ color: '#fff', fontSize: '17px', margin: '0 0 8px 0', fontWeight: 600 }}>Evidence Backpack</h2>
              <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: '0 0 16px 0' }}>
                Evidence Backpack keeps user-supplied references, notes, recorded states, limitations, and governance history available for the journey.
              </p>
              <Link href="/evidence" className="btn-primary" style={{ width: '180px', marginTop: 0, textAlign: 'center', textDecoration: 'none', display: 'inline-block', background: '#1f2833', color: '#66fcf1' }}>
                Evidence Backpack
              </Link>
            </section>
          </aside>
        </section>
      </div>
    </Layout>
  );
}
