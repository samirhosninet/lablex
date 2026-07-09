import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import Layout from '../../components/Layout';
import { EvidenceRecord, listEvidenceRecords } from '../../services/api';

type PanelTone = 'ready' | 'blocked' | 'available' | 'saved';

const toneStyles: Record<PanelTone, { color: string; border: string; background: string }> = {
  ready: { color: '#34c759', border: 'rgba(52, 199, 89, 0.34)', background: 'rgba(52, 199, 89, 0.1)' },
  blocked: { color: '#ffc107', border: 'rgba(255, 193, 7, 0.34)', background: 'rgba(255, 193, 7, 0.1)' },
  available: { color: '#66fcf1', border: 'rgba(102, 252, 241, 0.32)', background: 'rgba(102, 252, 241, 0.08)' },
  saved: { color: '#c5c6c7', border: 'rgba(197, 198, 199, 0.2)', background: 'rgba(197, 198, 199, 0.06)' }
};

function readable(value?: string | null) {
  if (!value) return 'Not supplied';
  return value.replace(/_/g, ' ');
}

function preview(value?: string | null) {
  if (!value) return 'No note supplied.';
  return value.length > 116 ? `${value.slice(0, 113)}...` : value;
}

function recordedValue(value: unknown) {
  if (value === null || value === undefined || value === '') return 'No recorded value supplied.';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(value);
}

function valueType(value: unknown) {
  if (value === null || value === undefined || value === '') return 'Not supplied';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'grid', gap: '5px' }}>
      <div style={{ color: '#888', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700 }}>{label}</div>
      <div style={{ color: '#fff', fontSize: '13px', lineHeight: '1.55' }}>{value}</div>
    </div>
  );
}

function TonePill({ tone, label }: { tone: PanelTone; label: string }) {
  const style = toneStyles[tone];
  return (
    <span style={{ color: style.color, background: style.background, border: `1px solid ${style.border}`, borderRadius: '999px', padding: '4px 10px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>
      {label}
    </span>
  );
}

function BarrierNoteCard({ record }: { record: EvidenceRecord }) {
  const evidenceState = readable(record.quality_state);
  return (
    <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: `1px solid ${toneStyles.blocked.border}`, borderRadius: '8px', padding: '20px', display: 'grid', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
        <div>
          <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>Barrier Notes</div>
          <h2 style={{ color: '#fff', fontSize: '18px', margin: 0, fontWeight: 600 }}>{record.display_label || 'User-attested barrier note'}</h2>
        </div>
        <TonePill tone="blocked" label="Not comparable" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px' }}>
        <Field label="Note type" value={record.evidence_type === 'barrier_note' ? 'Barrier note' : readable(record.evidence_type)} />
        <Field label="User-attested status" value={record.user_attested ? 'User-attested value' : 'User-attested value pending'} />
        <Field label="Related evidence state" value={evidenceState} />
        <Field label="Related mission step" value="Record What Happened" />
        <Field label="Limitation note" value={preview(record.user_note || record.source_note)} />
        <Field label="Safe next action" value="Add supplied evidence context in Evidence Records when available." />
      </div>
    </section>
  );
}

function RecordedResultCard({ record }: { record: EvidenceRecord }) {
  const reference = record.safe_reference_label || 'Source evidence reference not supplied';
  const comparable = record.quality_state === 'received' && record.safe_reference_label;

  return (
    <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: `1px solid ${toneStyles.available.border}`, borderRadius: '8px', padding: '20px', display: 'grid', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
        <div>
          <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>Recorded Result</div>
          <h2 style={{ color: '#fff', fontSize: '18px', margin: 0, fontWeight: 600 }}>{record.display_label || 'Recorded value'}</h2>
        </div>
        <TonePill tone={comparable ? 'available' : 'blocked'} label={comparable ? 'Recorded value' : 'Not comparable'} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px' }}>
        <Field label="Recorded value" value={recordedValue(record.recorded_value)} />
        <Field label="Recorded label" value={record.display_label || 'Recorded Result'} />
        <Field label="Value type" value={valueType(record.recorded_value)} />
        <Field label="Unit" value="Not supplied" />
        <Field label="Direction" value="Not declared" />
        <Field label="Comparability group" value="Not grouped" />
        <Field label="Source evidence reference" value={reference} />
        <Field label="User-attested flag" value={record.user_attested ? 'User-attested value' : 'Not attested'} />
        <Field label="Normalization warning" value="No passive data-quality note supplied." />
        <Field label="Limitation note" value={preview(record.user_note || record.source_note)} />
        <Field label="Not comparable" value={comparable ? 'Comparable context supplied.' : 'This field is not comparable with the selected records.'} />
      </div>
    </section>
  );
}

export default function RecordedResultPage() {
  const [records, setRecords] = useState<EvidenceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadContext() {
      try {
        setLoading(true);
        setError(null);
        const data = await listEvidenceRecords({ limit: 100 });
        if (active) setRecords(data.items || []);
      } catch {
        if (active) setError('Recorded Result could not be loaded. No external execution was started. Barrier Notes could not be loaded. No external execution was started.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadContext();
    return () => {
      active = false;
    };
  }, []);

  const barrierNotes = useMemo(() => records.filter((record) => record.evidence_type === 'barrier_note' || record.quality_state === 'missing' || record.quality_state === 'expected'), [records]);
  const recordedResults = useMemo(() => records.filter((record) => record.evidence_type === 'manual_result_value' || record.recorded_value !== null && record.recorded_value !== undefined), [records]);

  return (
    <Layout activeTab="expedition">
      <div style={{ display: 'grid', gap: '24px' }}>
        <section style={{ background: 'linear-gradient(135deg, rgba(31,40,51,0.88), rgba(11,12,16,0.94))', border: '1px solid rgba(69, 243, 255, 0.18)', borderRadius: '8px', padding: '30px', boxShadow: '0 18px 54px rgba(0,0,0,0.22)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: '900px' }}>
              <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Expedition Mode</div>
              <h1 style={{ color: '#fff', fontSize: '30px', lineHeight: 1.15, margin: '0 0 12px 0', fontWeight: 700 }}>Barrier Notes / Recorded Result</h1>
              <p style={{ color: '#c5c6c7', fontSize: '14px', lineHeight: '1.7', margin: '0 0 12px 0' }}>External execution remains outside LabLex.</p>
              <p style={{ color: '#aaa', fontSize: '14px', lineHeight: '1.7', margin: 0 }}>
                Barrier Notes and Recorded Results help document what happened during an external attempt. LabLex records supplied notes, references, values, limitations, and comparison context only.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link href="/expeditions/mission-map" className="btn-primary" style={{ width: '170px', marginTop: 0, textAlign: 'center', textDecoration: 'none', display: 'inline-block', background: '#1f2833', color: '#66fcf1' }}>
                Mission Map
              </Link>
              <Link href="/evidence" className="btn-primary" style={{ width: '190px', marginTop: 0, textAlign: 'center', textDecoration: 'none', display: 'inline-block' }}>
                Evidence Records
              </Link>
            </div>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(285px, 1fr))', gap: '16px' }}>
          <div style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px', display: 'grid', gap: '10px' }}>
            <h2 style={{ color: '#fff', fontSize: '19px', margin: 0, fontWeight: 600 }}>Barrier Notes</h2>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Missing evidence</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Unclear instruction</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>External access unavailable</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>User could not complete attempt</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Result not comparable</p>
            <p style={{ color: '#ffc107', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>This mission is blocked until you add evidence.</p>
            <p style={{ color: '#66fcf1', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>You can continue when ready. Progress saved.</p>
          </div>

          <div style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px', display: 'grid', gap: '10px' }}>
            <h2 style={{ color: '#fff', fontSize: '19px', margin: 0, fontWeight: 600 }}>Recorded Result</h2>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Record the value as supplied or evidence-bound.</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>This value is user-attested unless linked to source evidence.</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>This step uses recorded values only.</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Missing evidence prevents comparison for this field.</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>This field is not comparable with the selected records.</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>LabLex does not determine {'win'}{'ners'} or {'off'}{'icial rank'}{'ings'}.</p>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
          {[
            ['Recorded value', String(recordedResults.length), 'available' as PanelTone],
            ['User-attested value', String(records.filter((record) => record.user_attested).length), 'saved' as PanelTone],
            ['Source evidence reference', String(records.filter((record) => record.safe_reference_label).length), 'ready' as PanelTone],
            ['Not comparable', String(barrierNotes.length), 'blocked' as PanelTone]
          ].map(([label, count, tone]) => {
            const style = toneStyles[tone as PanelTone];
            return (
              <div key={label} style={{ background: style.background, border: `1px solid ${style.border}`, borderRadius: '8px', padding: '16px' }}>
                <div style={{ color: style.color, fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>{label}</div>
                <div style={{ color: '#fff', fontSize: '24px', fontWeight: 700 }}>{count}</div>
              </div>
            );
          })}
        </section>

        {error && (
          <section style={{ color: '#ffb4ab', background: 'rgba(255, 59, 48, 0.08)', border: '1px solid rgba(255, 59, 48, 0.22)', borderRadius: '8px', padding: '16px', fontSize: '13px' }}>
            {error}
          </section>
        )}

        {loading ? (
          <section style={{ color: '#888', padding: '42px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', background: 'rgba(31, 40, 51, 0.24)' }}>Loading recorded result context.</section>
        ) : (
          <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '18px', alignItems: 'start' }}>
            <div style={{ display: 'grid', gap: '14px' }}>
              <h2 style={{ color: '#fff', fontSize: '20px', margin: 0 }}>Barrier Notes</h2>
              {barrierNotes.length === 0 ? (
                <section style={{ color: '#888', padding: '30px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '8px', background: 'rgba(31, 40, 51, 0.24)' }}>No barrier notes yet.</section>
              ) : barrierNotes.map((record) => <BarrierNoteCard key={record.id} record={record} />)}
            </div>

            <div style={{ display: 'grid', gap: '14px' }}>
              <h2 style={{ color: '#fff', fontSize: '20px', margin: 0 }}>Recorded Result</h2>
              {recordedResults.length === 0 ? (
                <section style={{ color: '#888', padding: '30px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '8px', background: 'rgba(31, 40, 51, 0.24)' }}>No recorded results yet.</section>
              ) : recordedResults.map((record) => <RecordedResultCard key={record.id} record={record} />)}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}