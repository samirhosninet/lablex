import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { ArenaRecordSummary, listArenaRecords } from '../../../services/api';

const TYPE_LABELS: Record<string, string> = {
  competition: 'Competition',
  benchmark: 'Benchmark',
  game_interactive_arena: 'Interactive Arena',
  external_tool_output: 'External Output',
  human_review: 'Human Review',
  custom_arena: 'Custom Arena',
  manual_evidence_only: 'Manual Evidence Only'
};

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  incomplete: 'Incomplete',
  ready: 'Ready',
  archived: 'Archived'
};

function typeLabel(value: string) {
  return TYPE_LABELS[value] || value.replace(/_/g, ' ');
}

function statusLabel(value: string) {
  return STATUS_LABELS[value] || value;
}

function statusTone(value: string) {
  if (value === 'ready') return { color: '#34c759', background: 'rgba(52, 199, 89, 0.12)', border: 'rgba(52, 199, 89, 0.32)' };
  if (value === 'archived') return { color: '#888', background: 'rgba(255, 255, 255, 0.04)', border: 'rgba(255, 255, 255, 0.1)' };
  if (value === 'incomplete') return { color: '#ffc107', background: 'rgba(255, 193, 7, 0.12)', border: 'rgba(255, 193, 7, 0.32)' };
  return { color: '#45f3ff', background: 'rgba(69, 243, 255, 0.1)', border: 'rgba(69, 243, 255, 0.22)' };
}

export default function SelectArena() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedArena, setSelectedArena] = useState<ArenaRecordSummary | null>(null);
  const [arenas, setArenas] = useState<ArenaRecordSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadArenas = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await listArenaRecords({ limit: 100 });
        setArenas(data.items || []);
      } catch (err: any) {
        setError(err.message || 'Arena records could not be loaded.');
      } finally {
        setLoading(false);
      }
    };

    loadArenas();
  }, []);

  const typeOptions = useMemo(() => {
    const values = Array.from(new Set(arenas.map((arena) => arena.arena_type))).sort();
    return ['all', ...values];
  }, [arenas]);

  const filteredArenas = arenas.filter((arena) => {
    const searchable = [arena.name, arena.source_name, arena.description, arena.arena_type, arena.status]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    const matchesSearch = searchable.includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || arena.arena_type === selectedType;
    const matchesStatus = selectedStatus === 'all' || arena.status === selectedStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <Layout activeTab="create-run">
      <div style={{ marginBottom: '22px' }}>
        <h1 style={{ color: '#fff', fontSize: '24px', fontWeight: 600, margin: '0 0 8px 0' }}>Select Arena Context</h1>
        <p style={{ color: '#c5c6c7', fontSize: '13px', margin: 0, lineHeight: '1.6', maxWidth: '820px' }}>
          External execution remains outside LabLex. Select or add a descriptive Arena Record before checking whether the metadata is ready.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '22px' }}>
        <input
          type="text"
          placeholder="Search Arena Records"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="form-input"
          style={{ flex: '1 1 260px', minHeight: '42px' }}
        />
        <select value={selectedType} onChange={(event) => setSelectedType(event.target.value)} className="form-input" style={{ width: '210px', minHeight: '42px' }}>
          {typeOptions.map((value) => <option key={value} value={value}>{value === 'all' ? 'All Types' : typeLabel(value)}</option>)}
        </select>
        <select value={selectedStatus} onChange={(event) => setSelectedStatus(event.target.value)} className="form-input" style={{ width: '160px', minHeight: '42px' }}>
          <option value="all">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="incomplete">Incomplete</option>
          <option value="ready">Ready</option>
          <option value="archived">Archived</option>
        </select>
        <button type="button" className="btn-primary" style={{ width: '190px', marginTop: 0 }} onClick={() => router.push('/runs/arena/create')}>
          Add Arena Record
        </button>
      </div>

      {error && (
        <div style={{ color: '#ff3b30', background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.25)', borderRadius: '8px', padding: '12px 16px', marginBottom: '18px', fontSize: '13px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(320px, 0.7fr)', gap: '24px', alignItems: 'start' }}>
        <section>
          {loading ? (
            <div style={{ color: '#888', padding: '40px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}>Loading Arena Records...</div>
          ) : filteredArenas.length === 0 ? (
            <div style={{ color: '#888', padding: '40px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '8px' }}>
              <h3 style={{ color: '#fff', fontSize: '17px', margin: '0 0 8px 0' }}>No Arena Records found</h3>
              <p style={{ margin: '0 0 18px 0', fontSize: '13px' }}>Create a descriptive Arena Record to begin metadata readiness review.</p>
              <button type="button" className="btn-primary" style={{ width: '190px', marginTop: 0 }} onClick={() => router.push('/runs/arena/create')}>
                Add Arena Record
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '14px' }}>
              {filteredArenas.map((arena) => {
                const tone = statusTone(arena.status);
                return (
                  <button
                    key={arena.id}
                    type="button"
                    onClick={() => setSelectedArena(arena)}
                    style={{
                      textAlign: 'left',
                      background: selectedArena?.id === arena.id ? 'rgba(69, 243, 255, 0.08)' : 'rgba(31, 40, 51, 0.45)',
                      border: `1px solid ${selectedArena?.id === arena.id ? 'rgba(69, 243, 255, 0.45)' : 'rgba(255,255,255,0.08)'}`,
                      borderRadius: '8px',
                      padding: '18px',
                      cursor: 'pointer',
                      minHeight: '184px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <span style={{ color: '#66fcf1', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>{typeLabel(arena.arena_type)}</span>
                      <span style={{ color: tone.color, background: tone.background, border: `1px solid ${tone.border}`, borderRadius: '999px', padding: '2px 8px', fontSize: '10px', fontWeight: 700 }}>{statusLabel(arena.status)}</span>
                    </div>
                    <h3 style={{ margin: '0 0 8px 0', color: '#fff', fontSize: '16px', fontWeight: 600 }}>{arena.name}</h3>
                    <p style={{ color: '#aaa', fontSize: '12px', lineHeight: '1.5', margin: '0 0 12px 0', minHeight: '54px' }}>{arena.description || 'No description provided.'}</p>
                    <div style={{ color: '#888', fontSize: '11px' }}>Source Name: <span style={{ color: '#c5c6c7' }}>{arena.source_name || 'Not declared'}</span></div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <aside style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px', position: 'sticky', top: '20px' }}>
          {selectedArena ? (
            <>
              <div style={{ marginBottom: '18px' }}>
                <span style={{ color: '#66fcf1', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>{typeLabel(selectedArena.arena_type)}</span>
                <h2 style={{ color: '#fff', fontSize: '20px', margin: '8px 0 10px 0', fontWeight: 600 }}>{selectedArena.name}</h2>
                <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{selectedArena.description || 'No description provided.'}</p>
              </div>
              <div style={{ display: 'grid', gap: '10px', marginBottom: '22px', color: '#c5c6c7', fontSize: '12px' }}>
                <div>Status: <strong style={{ color: '#fff' }}>{statusLabel(selectedArena.status)}</strong></div>
                <div>Visibility: <strong style={{ color: '#fff' }}>{selectedArena.visibility}</strong></div>
                <div>Source Name: <strong style={{ color: '#fff' }}>{selectedArena.source_name || 'Not declared'}</strong></div>
              </div>
              <div style={{ display: 'grid', gap: '10px' }}>
                <button type="button" className="btn-primary" style={{ width: '100%', marginTop: 0 }} onClick={() => router.push(`/runs/arena/${selectedArena.id}`)}>Select Arena</button>
                <button type="button" className="btn-primary" style={{ width: '100%', marginTop: 0, background: '#1f2833', color: '#66fcf1' }} onClick={() => router.push(`/runs/arena/readiness?arenaId=${selectedArena.id}`)}>Check Readiness</button>
                <button type="button" className="btn-logout" style={{ width: '100%' }} onClick={() => router.push(`/runs/arena/create?id=${selectedArena.id}`)}>Edit Details</button>
              </div>
            </>
          ) : (
            <>
              <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 10px 0', fontWeight: 600 }}>Arena Record Intake</h2>
              <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.6', margin: '0 0 16px 0' }}>
                This creates or updates a descriptive Arena Record.
              </p>
              <p style={{ color: '#888', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>
                Select a record to inspect details, or add a new record with evidence expectations and result fields.
              </p>
            </>
          )}
        </aside>
      </div>
    </Layout>
  );
}
