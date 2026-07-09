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

function statusTone(value: string) {
  if (value === 'ready') return '#34c759';
  if (value === 'blocked') return '#ff3b30';
  if (value === 'archived') return '#888';
  return '#ffc107';
}

function noteText(value: unknown) {
  if (!value) return 'None provided';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'note' in value) {
    return String((value as { note?: unknown }).note || 'None provided');
  }
  return JSON.stringify(value);
}

function ReadinessList({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div>
      <h3 style={{ color: '#fff', fontSize: '14px', margin: '0 0 8px 0', fontWeight: 600 }}>{title}</h3>
      {items.length === 0 ? (
        <p style={{ color: '#888', fontSize: '12px', margin: 0 }}>None reported.</p>
      ) : (
        <ul style={{ margin: 0, paddingLeft: '18px', color, fontSize: '12px', lineHeight: '1.6' }}>
          {items.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
      )}
    </div>
  );
}

export default function ArenaDetail() {
  const router = useRouter();
  const arenaId = typeof router.query.id === 'string' ? router.query.id : null;
  const [arena, setArena] = useState<ArenaRecord | null>(null);
  const [readiness, setReadiness] = useState<ArenaReadiness | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!arenaId) return;

    const loadArena = async () => {
      try {
        setLoading(true);
        setError(null);
        const [record, readinessResult] = await Promise.all([
          getArenaRecord(arenaId),
          getArenaReadiness(arenaId)
        ]);
        setArena(record);
        setReadiness(readinessResult);
      } catch (err: any) {
        setError(err.message || 'Arena Record could not be loaded.');
      } finally {
        setLoading(false);
      }
    };

    loadArena();
  }, [arenaId]);

  if (loading) {
    return <Layout activeTab="create-run"><div style={{ color: '#888', padding: '40px', textAlign: 'center' }}>Loading Arena Record...</div></Layout>;
  }

  if (error || !arena) {
    return <Layout activeTab="create-run"><div style={{ color: '#ff3b30', padding: '40px', textAlign: 'center' }}>{error || 'Arena Record was not found.'}</div></Layout>;
  }

  return (
    <Layout activeTab="create-run">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'flex-start', marginBottom: '22px' }}>
        <div>
          <span style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{typeLabel(arena.arena_type)}</span>
          <h1 style={{ color: '#fff', fontSize: '26px', fontWeight: 600, margin: '8px 0' }}>{arena.name}</h1>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0, maxWidth: '850px' }}>
            External execution remains outside LabLex. This page describes the Arena Record metadata currently stored for readiness review.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button type="button" className="btn-logout" style={{ width: '130px' }} onClick={() => router.push('/runs/arena/select')}>Back to Arena</button>
          <button type="button" className="btn-primary" style={{ width: '150px', marginTop: 0 }} onClick={() => router.push(`/runs/arena/create?id=${arena.id}`)}>Edit Details</button>
          <button type="button" className="btn-primary" style={{ width: '170px', marginTop: 0, background: '#1f2833', color: '#66fcf1' }} onClick={() => router.push(`/runs/arena/readiness?arenaId=${arena.id}`)}>Check Readiness</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '22px', alignItems: 'start' }}>
        <main style={{ display: 'grid', gap: '18px' }}>
          <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '8px', padding: '22px' }}>
            <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 14px 0', fontWeight: 600 }}>Record Summary</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px', color: '#c5c6c7', fontSize: '13px' }}>
              <div>Status<br /><strong style={{ color: '#fff' }}>{arena.status}</strong></div>
              <div>Visibility<br /><strong style={{ color: '#fff' }}>{arena.visibility}</strong></div>
              <div>Source Name<br /><strong style={{ color: '#fff' }}>{arena.source_name || 'Not declared'}</strong></div>
              <div>Source Reference<br /><strong style={{ color: '#fff' }}>{arena.source_reference || 'Not declared'}</strong></div>
            </div>
            <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: '18px 0 0 0' }}>{arena.description || 'No description provided.'}</p>
          </section>

          <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '8px', padding: '22px' }}>
            <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 14px 0', fontWeight: 600 }}>Evidence Requirements</h2>
            {arena.evidence_requirements.length === 0 ? (
              <p style={{ color: '#888', fontSize: '13px', margin: 0 }}>No evidence requirements have been declared.</p>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {arena.evidence_requirements.map((item) => (
                  <div key={item.evidence_label} style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '14px' }}>
                    <h3 style={{ color: '#fff', fontSize: '15px', margin: '0 0 6px 0', fontWeight: 600 }}>{item.evidence_label}</h3>
                    <p style={{ color: '#aaa', fontSize: '12px', margin: '0 0 8px 0', lineHeight: '1.5' }}>{item.description || 'No description provided.'}</p>
                    <div style={{ color: '#888', fontSize: '11px' }}>{item.evidence_type} · {item.required ? 'Required' : 'Optional'} · {item.manual_evidence_mode ? 'Manual Evidence Mode' : 'Declared Evidence Mode'}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '8px', padding: '22px' }}>
            <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 14px 0', fontWeight: 600 }}>Expected Result Fields</h2>
            {arena.expected_result_fields.length === 0 ? (
              <p style={{ color: '#888', fontSize: '13px', margin: 0 }}>No result fields have been declared.</p>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {arena.expected_result_fields.map((item) => (
                  <div key={item.field_label} style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '14px' }}>
                    <h3 style={{ color: '#fff', fontSize: '15px', margin: '0 0 6px 0', fontWeight: 600 }}>{item.field_label}</h3>
                    <p style={{ color: '#aaa', fontSize: '12px', margin: '0 0 8px 0', lineHeight: '1.5' }}>{item.description || 'No description provided.'}</p>
                    <div style={{ color: '#888', fontSize: '11px' }}>{item.value_type} · {item.metric_direction} · {item.required ? 'Required' : 'Optional'}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '8px', padding: '22px' }}>
            <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 14px 0', fontWeight: 600 }}>Advanced Details</h2>
            <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: '0 0 12px 0' }}><strong style={{ color: '#fff' }}>Compatibility Notes:</strong> {noteText(arena.compatibility_notes)}</p>
            <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: 0 }}><strong style={{ color: '#fff' }}>Governance Notes:</strong> {noteText(arena.governance_metadata)}</p>
          </section>
        </main>

        <aside style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px', position: 'sticky', top: '20px' }}>
          <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 8px 0', fontWeight: 600 }}>Readiness</h2>
          <p style={{ color: '#888', fontSize: '12px', lineHeight: '1.6', margin: '0 0 16px 0' }}>Readiness checks whether LabLex has enough metadata for a session shell.</p>
          {readiness && (
            <>
              <div style={{ color: statusTone(readiness.status), border: `1px solid ${statusTone(readiness.status)}`, borderRadius: '8px', padding: '10px 12px', fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '16px' }}>{readiness.status}</div>
              <div style={{ display: 'grid', gap: '16px' }}>
                <ReadinessList title="Blockers" items={readiness.blockers} color="#ff3b30" />
                <ReadinessList title="Warnings" items={readiness.warnings} color="#ffc107" />
                <ReadinessList title="Information" items={readiness.info} color="#66fcf1" />
              </div>
            </>
          )}
        </aside>
      </div>
    </Layout>
  );
}
