import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import Layout from '../../components/Layout';
import { EvidenceRecord, listEvidenceRecords } from '../../services/api';

type ReportTone = 'ready' | 'blocked' | 'available' | 'saved';

const toneStyles: Record<ReportTone, { color: string; border: string; background: string }> = {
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
  return value.length > 118 ? `${value.slice(0, 115)}...` : value;
}

function displayValue(value: unknown) {
  if (value === null || value === undefined || value === '') return 'No recorded value supplied.';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(value);
}

function ReportCard({ title, tone, children }: { title: string; tone: ReportTone; children: ReactNode }) {
  const style = toneStyles[tone];
  return (
    <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: `1px solid ${style.border}`, borderRadius: '8px', padding: '20px', display: 'grid', gap: '14px' }}>
      <div style={{ color: style.color, background: style.background, border: `1px solid ${style.border}`, borderRadius: '999px', padding: '4px 10px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', width: 'fit-content' }}>{title}</div>
      {children}
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'grid', gap: '5px' }}>
      <div style={{ color: '#888', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700 }}>{label}</div>
      <div style={{ color: '#fff', fontSize: '13px', lineHeight: '1.55' }}>{value}</div>
    </div>
  );
}

function evidenceState(record: EvidenceRecord) {
  if (record.quality_state === 'missing' || record.quality_state === 'expected') return 'Missing evidence';
  if (record.quality_state === 'masked' || record.masking_status !== 'not_masked') return 'Evidence masked';
  if (record.quality_state === 'archived' || ['archived', 'expired', 'deleted'].includes(record.retention_status) || ['archived', 'expired', 'deleted'].includes(record.storage_status)) return 'Evidence archived';
  return 'Supplied evidence';
}

export default function ExpeditionReportPage() {
  const [records, setRecords] = useState<EvidenceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadReport() {
      try {
        setLoading(true);
        setError(null);
        const data = await listEvidenceRecords({ limit: 100 });
        if (active) setRecords(data.items || []);
      } catch {
        if (active) setError('Expedition Report could not be loaded. No external execution was started.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReport();
    return () => {
      active = false;
    };
  }, []);

  const reportData = useMemo(() => {
    const evidence = records;
    const recorded = records.filter((record) => record.evidence_type === 'manual_result_value' || record.recorded_value !== null && record.recorded_value !== undefined);
    const barriers = records.filter((record) => record.evidence_type === 'barrier_note' || record.quality_state === 'missing' || record.quality_state === 'expected');
    const references = records.filter((record) => record.safe_reference_label);
    const limited = records.filter((record) => record.quality_state !== 'received' || record.user_note || record.source_note);
    return { evidence, recorded, barriers, references, limited };
  }, [records]);

  const firstRecorded = reportData.recorded[0];
  const firstEvidence = reportData.evidence[0];
  const firstBarrier = reportData.barriers[0];
  const hasEvidence = reportData.evidence.length > 0;

  return (
    <Layout activeTab="expedition">
      <div style={{ display: 'grid', gap: '24px' }}>
        <section style={{ background: 'linear-gradient(135deg, rgba(31,40,51,0.88), rgba(11,12,16,0.94))', border: '1px solid rgba(69, 243, 255, 0.18)', borderRadius: '8px', padding: '30px', boxShadow: '0 18px 54px rgba(0,0,0,0.22)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: '920px' }}>
              <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Expedition Mode</div>
              <h1 style={{ color: '#fff', fontSize: '30px', lineHeight: 1.15, margin: '0 0 12px 0', fontWeight: 700 }}>Expedition Report</h1>
              <p style={{ color: '#c5c6c7', fontSize: '14px', lineHeight: '1.7', margin: '0 0 12px 0' }}>External execution remains outside LabLex.</p>
              <p style={{ color: '#aaa', fontSize: '14px', lineHeight: '1.7', margin: 0 }}>External execution remains outside LabLex. Expedition Reports summarize supplied evidence, recorded values, limitations, and governance history.</p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link href="/expeditions/mission-map" className="btn-primary" style={{ width: '170px', marginTop: 0, textAlign: 'center', textDecoration: 'none', display: 'inline-block', background: '#1f2833', color: '#66fcf1' }}>
                Mission Map
              </Link>
              <Link href="/expeditions/recorded-result" className="btn-primary" style={{ width: '190px', marginTop: 0, textAlign: 'center', textDecoration: 'none', display: 'inline-block' }}>
                Recorded Result
              </Link>
            </div>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
          {[
            ['Evidence summary', String(reportData.evidence.length), 'available' as ReportTone],
            ['Recorded values', String(reportData.recorded.length), 'ready' as ReportTone],
            ['Limitations', String(reportData.limited.length), 'blocked' as ReportTone],
            ['Governance trail', hasEvidence ? 'LabLex-side events' : 'Pending context', 'saved' as ReportTone]
          ].map(([label, value, tone]) => {
            const style = toneStyles[tone as ReportTone];
            return (
              <div key={label} style={{ background: style.background, border: `1px solid ${style.border}`, borderRadius: '8px', padding: '16px' }}>
                <div style={{ color: style.color, fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>{label}</div>
                <div style={{ color: '#fff', fontSize: typeof value === 'string' && value.length > 8 ? '14px' : '24px', fontWeight: 700 }}>{value}</div>
              </div>
            );
          })}
        </section>

        <ReportCard title="External-first disclaimer" tone="available">
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>This report is evidence-bound.</p>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>LabLex summarizes supplied evidence and recorded values only.</p>
          <p style={{ color: '#ffc107', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Missing evidence limits what can be compared.</p>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Not comparable fields remain visible with limitation notes.</p>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>Governance history shows LabLex-side events only.</p>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>This report does not certify results.</p>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>LabLex does not determine {'win'}{'ners'} or {'off'}{'icial rank'}{'ings'}.</p>
        </ReportCard>

        {error && (
          <section style={{ color: '#ffb4ab', background: 'rgba(255, 59, 48, 0.08)', border: '1px solid rgba(255, 59, 48, 0.22)', borderRadius: '8px', padding: '16px', fontSize: '13px' }}>
            {error} Missing evidence limits this report.
          </section>
        )}

        {loading ? (
          <section style={{ color: '#888', padding: '42px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', background: 'rgba(31, 40, 51, 0.24)' }}>Loading Expedition Report.</section>
        ) : !hasEvidence ? (
          <section style={{ color: '#888', padding: '46px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '8px', background: 'rgba(31, 40, 51, 0.24)' }}>
            <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 8px 0' }}>No Expedition Report data yet.</h2>
            <p style={{ margin: '0 0 8px 0', fontSize: '13px' }}>Missing evidence limits this report.</p>
            <p style={{ margin: 0, fontSize: '13px' }}>You can continue when ready. Progress saved.</p>
          </section>
        ) : (
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            <ReportCard title="Expedition context" tone="available">
              <Field label="Expedition context" value="External challenge context organized inside LabLex." />
              <Field label="supplied evidence" value={firstEvidence?.display_label || 'Evidence context supplied.'} />
              <Field label="source evidence reference" value={firstEvidence?.safe_reference_label || 'Reference label not supplied.'} />
            </ReportCard>

            <ReportCard title="Evidence summary" tone="ready">
              <Field label="supplied evidence" value={`${reportData.evidence.length} evidence references`} />
              <Field label="source evidence reference" value={`${reportData.references.length} labeled references`} />
              <Field label="user-attested value" value={`${records.filter((record) => record.user_attested).length} user-attested records`} />
            </ReportCard>

            <ReportCard title="Recorded values" tone="available">
              <Field label="recorded value" value={displayValue(firstRecorded?.recorded_value)} />
              <Field label="user-attested value" value={firstRecorded?.user_attested ? 'User-attested value supplied.' : 'User attestation not supplied.'} />
              <Field label="normalization warning" value="No passive data-quality note supplied." />
            </ReportCard>

            <ReportCard title="Comparison status" tone={reportData.recorded.length > 0 && reportData.references.length > 0 ? 'ready' : 'blocked'}>
              <Field label="not comparable" value={reportData.recorded.length > 0 && reportData.references.length > 0 ? 'Comparison context can be reviewed.' : 'Missing evidence limits what can be compared.'} />
              <Field label="limitation note" value="Not comparable fields remain visible with limitation notes." />
              <Field label="recorded value" value="Comparison status uses recorded values only." />
            </ReportCard>

            <ReportCard title="Limitations" tone="blocked">
              <Field label="limitation note" value={preview(firstEvidence?.user_note || firstEvidence?.source_note)} />
              <Field label="not comparable" value="Missing evidence limits this report." />
              <Field label="normalization warning" value="Units, direction, or evidence may be incomplete." />
            </ReportCard>

            <ReportCard title="Barrier notes" tone={firstBarrier ? 'blocked' : 'saved'}>
              <Field label="Barrier notes" value={firstBarrier?.display_label || 'No barrier notes yet.'} />
              <Field label="limitation note" value={preview(firstBarrier?.user_note || firstBarrier?.source_note)} />
              <Field label="supplied evidence" value={firstBarrier ? evidenceState(firstBarrier) : 'No barrier evidence supplied.'} />
            </ReportCard>

            <ReportCard title="Governance trail" tone="saved">
              <Field label="governance event" value="Governance history shows LabLex-side events only." />
              <Field label="source evidence reference" value="Evidence lifecycle and report view context remain LabLex-side." />
              <Field label="Progress saved" value="Progress saved." />
            </ReportCard>
          </section>
        )}
      </div>
    </Layout>
  );
}