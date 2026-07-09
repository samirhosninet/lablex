import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { ArenaReadiness, ArenaRecord, getArenaReadiness, getArenaRecord } from '../../../services/api';

const TYPE_LABELS: Record<string, string> = {
  competition: 'Competition',
  benchmark: 'Benchmark',
  game_interactive_arena: 'Interactive Arena',
  external_tool_output: 'External Output',
  human_review: 'Human Review',
  custom_arena: 'Custom Arena',
  manual_evidence_only: 'Manual Evidence Only'
};

function typeLabel(value: string) {
  return TYPE_LABELS[value] || value.replace(/_/g, ' ');
}

function readinessTone(status: string) {
  if (status === 'ready') return { color: '#34c759', background: 'rgba(52, 199, 89, 0.12)' };
  if (status === 'blocked') return { color: '#ff3b30', background: 'rgba(255, 59, 48, 0.12)' };
  if (status === 'archived') return { color: '#888', background: 'rgba(255, 255, 255, 0.05)' };
  return { color: '#ffc107', background: 'rgba(255, 193, 7, 0.12)' };
}

function ResultList({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '8px', padding: '20px' }}>
      <h2 style={{ color: '#fff', fontSize: '16px', margin: '0 0 12px 0', fontWeight: 600 }}>{title}</h2>
      {items.length === 0 ? (
        <p style={{ color: '#888', fontSize: '13px', margin: 0 }}>None reported.</p>
      ) : (
        <ul style={{ color, fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
          {items.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
      )}
    </section>
  );
}

export default function ReadinessCheck() {
  const router = useRouter();
  const arenaId = typeof router.query.arenaId === 'string' ? router.query.arenaId : null;
  const [arena, setArena] = useState<ArenaRecord | null>(null);
  const [readiness, setReadiness] = useState<ArenaReadiness | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReadiness = async (id: string, refreshOnly = false) => {
    try {
      refreshOnly ? setRefreshing(true) : setLoading(true);
      setError(null);
      const [record, readinessResult] = await Promise.all([
        getArenaRecord(id),
        getArenaReadiness(id)
      ]);
      setArena(record);
      setReadiness(readinessResult);
    } catch (err: any) {
      setError(err.message || 'Readiness could not be loaded.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!arenaId) return;
    loadReadiness(arenaId);
  }, [arenaId]);

  if (!arenaId) {
    return <Layout activeTab="create-run"><div style={{ color: '#ff3b30', padding: '40px', textAlign: 'center' }}>Arena Record identifier is required.</div></Layout>;
  }

  if (loading) {
    return <Layout activeTab="create-run"><div style={{ color: '#888', padding: '40px', textAlign: 'center' }}>Loading readiness check...</div></Layout>;
  }

  if (error || !arena || !readiness) {
    return <Layout activeTab="create-run"><div style={{ color: '#ff3b30', padding: '40px', textAlign: 'center' }}>{error || 'Readiness check was not available.'}</div></Layout>;
  }

  const tone = readinessTone(readiness.status);

  return (
    <Layout activeTab="create-run">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <span style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{typeLabel(arena.arena_type)}</span>
          <h1 style={{ color: '#fff', fontSize: '26px', fontWeight: 600, margin: '8px 0' }}>Arena Readiness Check</h1>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0, maxWidth: '840px' }}>
            Readiness checks whether LabLex has enough metadata for a session shell. Evidence will be added later.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button type="button" className="btn-logout" style={{ width: '130px' }} onClick={() => router.push(`/runs/arena/${arena.id}`)}>Back to Arena</button>
          <button type="button" className="btn-primary" style={{ width: '130px', marginTop: 0 }} onClick={() => router.push(`/runs/arena/create?id=${arena.id}`)}>Fix Details</button>
          <button type="button" className="btn-primary" style={{ width: '170px', marginTop: 0, background: '#1f2833', color: '#66fcf1' }} disabled={refreshing} onClick={() => loadReadiness(arena.id, true)}>{refreshing ? 'Refreshing...' : 'Refresh Readiness'}</button>
          <button type="button" className="btn-primary" style={{ width: '190px', marginTop: 0 }} disabled={!readiness.can_create_session_shell} onClick={() => router.push(`/runs/create?arenaId=${arena.id}`)}>Create Session Shell</button>
        </div>
      </div>

      <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '24px', marginBottom: '18px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 220px 220px', gap: '18px', alignItems: 'center' }}>
          <div>
            <h2 style={{ color: '#fff', fontSize: '20px', margin: '0 0 6px 0', fontWeight: 600 }}>{arena.name}</h2>
            <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{arena.description || 'No description provided.'}</p>
          </div>
          <div style={{ color: tone.color, background: tone.background, border: `1px solid ${tone.color}`, borderRadius: '8px', padding: '12px', textAlign: 'center', fontWeight: 700, textTransform: 'uppercase' }}>{readiness.status}</div>
          <div style={{ color: '#c5c6c7', fontSize: '12px', lineHeight: '1.6' }}>
            <div>Comparable: <strong style={{ color: readiness.comparable ? '#34c759' : '#ffc107' }}>{readiness.comparable ? 'Yes' : 'No'}</strong></div>
            <div>Session Shell Metadata: <strong style={{ color: readiness.can_create_session_shell ? '#34c759' : '#ffc107' }}>{readiness.can_create_session_shell ? 'Ready' : 'Not Ready'}</strong></div>
          </div>
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        <ResultList title="Blockers" items={readiness.blockers} color="#ff3b30" />
        <ResultList title="Warnings" items={readiness.warnings} color="#ffc107" />
        <ResultList title="Information" items={readiness.info} color="#66fcf1" />
      </div>
    </Layout>
  );
}
