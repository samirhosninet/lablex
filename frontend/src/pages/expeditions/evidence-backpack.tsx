import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import Layout from '../../components/Layout';
import { EvidenceRecord, listEvidenceRecords } from '../../services/api';

type BackpackState = 'available' | 'missing' | 'masked' | 'archived' | 'blocked' | 'saved';

const stateStyles: Record<BackpackState, { label: string; color: string; border: string; background: string }> = {
  available: { label: 'Evidence available', color: '#34c759', border: 'rgba(52, 199, 89, 0.34)', background: 'rgba(52, 199, 89, 0.1)' },
  missing: { label: 'Evidence missing', color: '#ffc107', border: 'rgba(255, 193, 7, 0.34)', background: 'rgba(255, 193, 7, 0.1)' },
  masked: { label: 'Evidence masked', color: '#c5c6c7', border: 'rgba(197, 198, 199, 0.24)', background: 'rgba(197, 198, 199, 0.07)' },
  archived: { label: 'Evidence archived', color: '#9aa0a6', border: 'rgba(154, 160, 166, 0.26)', background: 'rgba(154, 160, 166, 0.07)' },
  blocked: { label: 'Evidence missing', color: '#ffc107', border: 'rgba(255, 193, 7, 0.34)', background: 'rgba(255, 193, 7, 0.1)' },
  saved: { label: 'Progress saved', color: '#66fcf1', border: 'rgba(102, 252, 241, 0.3)', background: 'rgba(102, 252, 241, 0.08)' }
};

const typeLabels: Record<string, string> = {
  screenshot_reference: 'Screenshot Reference',
  file_reference: 'File Reference',
  link_reference: 'Link Reference',
  text_note: 'Text Note',
  manual_result_value: 'Manual Result Value',
  user_attested_observation: 'User-attested observation',
  barrier_note: 'Barrier note',
  source_reference: 'Source evidence reference'
};

function readable(value?: string | null) {
  if (!value) return 'Not set';
  return value.replace(/_/g, ' ');
}

function preview(value?: string | null) {
  if (!value) return 'No note supplied.';
  return value.length > 110 ? `${value.slice(0, 107)}...` : value;
}

function evidenceState(record: EvidenceRecord): BackpackState {
  if (record.quality_state === 'missing' || record.quality_state === 'expected') return 'missing';
  if (record.quality_state === 'masked' || record.masking_status !== 'not_masked') return 'masked';
  if (record.quality_state === 'archived' || ['archived', 'expired', 'deleted'].includes(record.retention_status) || ['archived', 'expired', 'deleted'].includes(record.storage_status)) return 'archived';
  if (record.quality_state === 'received') return 'available';
  return 'saved';
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'grid', gap: '5px' }}>
      <div style={{ color: '#888', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700 }}>{label}</div>
      <div style={{ color: '#fff', fontSize: '13px', lineHeight: '1.55' }}>{value}</div>
    </div>
  );
}

function StatePill({ state }: { state: BackpackState }) {
  const style = stateStyles[state];
  return (
    <span style={{ color: style.color, background: style.background, border: `1px solid ${style.border}`, borderRadius: '999px', padding: '4px 10px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>
      {style.label}
    </span>
  );
}

function EvidenceCard({ record }: { record: EvidenceRecord }) {
  const state = evidenceState(record);
  const typeLabel = typeLabels[record.evidence_type] || readable(record.evidence_type);

  return (
    <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: `1px solid ${stateStyles[state].border}`, borderRadius: '8px', padding: '20px', display: 'grid', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
        <div>
          <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>{typeLabel}</div>
          <h2 style={{ color: '#fff', fontSize: '18px', margin: 0, fontWeight: 600 }}>{record.display_label || 'Untitled evidence reference'}</h2>
        </div>
        <StatePill state={state} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '14px' }}>
        <Field label="Display label" value={record.display_label || 'Untitled evidence reference'} />
        <Field label="Evidence type" value={typeLabel} />
        <Field label="Quality state" value={readable(record.quality_state)} />
        <Field label="Masking status" value={readable(record.masking_status)} />
        <Field label="Sensitivity label" value={record.sensitivity_label || 'Not set'} />
        <Field label="Retention status" value={readable(record.retention_status)} />
        <Field label="Storage status" value={readable(record.storage_status)} />
        <Field label="User-attested flag" value={record.user_attested ? 'User-attested observation' : 'Not attested'} />
        <Field label="Safe reference label" value={record.safe_reference_label || 'Not set'} />
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
        <Field label="Source note preview" value={preview(record.source_note)} />
        <Field label="User note preview" value={preview(record.user_note)} />
      </div>
    </section>
  );
}

export default function EvidenceBackpackPage() {
  const [records, setRecords] = useState<EvidenceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadBackpack() {
      try {
        setLoading(true);
        setError(null);
        const data = await listEvidenceRecords({ limit: 100 });
        if (active) setRecords(data.items || []);
      } catch {
        if (active) setError('Evidence Backpack could not be loaded. No external execution was started.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBackpack();
    return () => {
      active = false;
    };
  }, []);

  const stateCounts = useMemo(() => records.reduce<Record<BackpackState, number>>((counts, record) => {
    const state = evidenceState(record);
    counts[state] += 1;
    return counts;
  }, { available: 0, missing: 0, masked: 0, archived: 0, blocked: 0, saved: 0 }), [records]);

  return (
    <Layout activeTab="expedition">
      <div style={{ display: 'grid', gap: '24px' }}>
        <section style={{ background: 'linear-gradient(135deg, rgba(31,40,51,0.88), rgba(11,12,16,0.94))', border: '1px solid rgba(69, 243, 255, 0.18)', borderRadius: '8px', padding: '30px', boxShadow: '0 18px 54px rgba(0,0,0,0.22)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: '890px' }}>
              <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Expedition Mode</div>
              <h1 style={{ color: '#fff', fontSize: '30px', lineHeight: 1.15, margin: '0 0 12px 0', fontWeight: 700 }}>Evidence Backpack</h1>
              <p style={{ color: '#c5c6c7', fontSize: '14px', lineHeight: '1.7', margin: '0 0 12px 0' }}>External execution remains outside LabLex.</p>
              <p style={{ color: '#aaa', fontSize: '14px', lineHeight: '1.7', margin: 0 }}>
                Your Evidence Backpack keeps user-supplied references, notes, observations, barrier notes, and recorded evidence states for this Expedition.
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

        <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(320px, 0.9fr)', gap: '18px', alignItems: 'stretch' }}>
          <div style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px', display: 'grid', gap: '12px' }}>
            <h2 style={{ color: '#fff', fontSize: '19px', margin: 0, fontWeight: 600 }}>Journey Support</h2>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Evidence is added by the user or organization.</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>LabLex records supplied evidence references and states only.</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Storage details are hidden.</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>You can continue when ready.</p>
            <p style={{ color: '#ffc107', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>This mission is blocked until you add evidence.</p>
            <p style={{ color: '#66fcf1', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Progress saved.</p>
          </div>

          <div style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px', display: 'grid', gap: '14px' }}>
            <h2 style={{ color: '#fff', fontSize: '19px', margin: 0, fontWeight: 600 }}>Evidence State Guide</h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <StatePill state="available" />
              <StatePill state="missing" />
              <StatePill state="masked" />
              <StatePill state="archived" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: '10px', color: '#c5c6c7', fontSize: '12px' }}>
              <div>Source evidence reference</div>
              <div>User-attested observation</div>
              <div>Barrier note</div>
              <div>Retention status</div>
              <div>Sensitivity label</div>
            </div>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          {(['available', 'missing', 'masked', 'archived'] as BackpackState[]).map((state) => {
            const style = stateStyles[state];
            return (
              <div key={state} style={{ background: style.background, border: `1px solid ${style.border}`, borderRadius: '8px', padding: '16px' }}>
                <div style={{ color: style.color, fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>{style.label}</div>
                <div style={{ color: '#fff', fontSize: '24px', fontWeight: 700 }}>{stateCounts[state]}</div>
              </div>
            );
          })}
        </section>

        {error && (
          <section style={{ color: '#ffb4ab', background: 'rgba(255, 59, 48, 0.08)', border: '1px solid rgba(255, 59, 48, 0.22)', borderRadius: '8px', padding: '16px', fontSize: '13px' }}>
            {error} Storage details are hidden.
          </section>
        )}

        {loading ? (
          <section style={{ color: '#888', padding: '42px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', background: 'rgba(31, 40, 51, 0.24)' }}>Loading Evidence Backpack.</section>
        ) : records.length === 0 ? (
          <section style={{ color: '#888', padding: '46px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '8px', background: 'rgba(31, 40, 51, 0.24)' }}>
            <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 8px 0' }}>No evidence references yet. Add user-supplied evidence when available.</h2>
            <p style={{ margin: 0, fontSize: '13px' }}>Storage details are hidden.</p>
          </section>
        ) : (
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '16px' }}>
            {records.map((record) => <EvidenceCard key={record.id} record={record} />)}
          </section>
        )}
      </div>
    </Layout>
  );
}
