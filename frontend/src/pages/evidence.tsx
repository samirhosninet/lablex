import { FormEvent, useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import {
  EvidenceMaskingStatus,
  EvidenceQualityState,
  EvidenceRecord,
  EvidenceRecordPayload,
  EvidenceRecordType,
  EvidenceRetentionStatus,
  EvidenceStorageStatus,
  archiveEvidenceRecord,
  createEvidenceRecord,
  listEvidenceRecords,
  maskEvidenceRecord,
  rejectEvidenceRecord,
  updateEvidenceRecord
} from '../services/api';

const EVIDENCE_TYPES: { value: EvidenceRecordType; label: string }[] = [
  { value: 'screenshot_reference', label: 'Screenshot Reference' },
  { value: 'file_reference', label: 'File Reference' },
  { value: 'link_reference', label: 'Link Reference' },
  { value: 'text_note', label: 'Text Note' },
  { value: 'manual_result_value', label: 'Manual Result Value' },
  { value: 'user_attested_observation', label: 'User Attested Observation' },
  { value: 'barrier_note', label: 'Barrier Note' },
  { value: 'source_reference', label: 'Source Reference' }
];

const QUALITY_STATES: { value: EvidenceQualityState; label: string }[] = [
  { value: 'expected', label: 'Expected' },
  { value: 'missing', label: 'Missing' },
  { value: 'received', label: 'Received' },
  { value: 'needs_review', label: 'Needs Review' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'masked', label: 'Masked' },
  { value: 'archived', label: 'Archived' }
];

const MASKING_STATUSES: { value: EvidenceMaskingStatus; label: string }[] = [
  { value: 'not_masked', label: 'Not Masked' },
  { value: 'masked', label: 'Masked' },
  { value: 'redacted', label: 'Redacted' }
];

const RETENTION_STATUSES: { value: EvidenceRetentionStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
  { value: 'expired', label: 'Expired' },
  { value: 'deleted', label: 'Deleted' }
];

const STORAGE_STATUSES: { value: EvidenceStorageStatus; label: string }[] = [
  { value: 'referenced', label: 'Referenced' },
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
  { value: 'expired', label: 'Expired' },
  { value: 'deleted', label: 'Deleted' }
];

const INITIAL_FORM = {
  runspec_id: '',
  arena_record_id: '',
  evidence_type: 'text_note' as EvidenceRecordType,
  quality_state: 'received' as EvidenceQualityState,
  display_label: '',
  source_note: '',
  user_note: '',
  safe_reference_label: '',
  masking_status: 'not_masked' as EvidenceMaskingStatus,
  sensitivity_label: '',
  retention_status: 'active' as EvidenceRetentionStatus,
  storage_status: 'referenced' as EvidenceStorageStatus,
  user_attested: false,
  recorded_value: ''
};

type EvidenceFormState = typeof INITIAL_FORM;

function optionLabel<T extends string>(options: { value: T; label: string }[], value?: string | null) {
  return options.find((option) => option.value === value)?.label || (value ? value.replace(/_/g, ' ') : 'Not set');
}

function preview(value?: string | null) {
  if (!value) return 'No note added.';
  return value.length > 120 ? `${value.slice(0, 117)}...` : value;
}

function compactRef(value?: string | null) {
  if (!value) return 'Not linked';
  if (value.length <= 14) return value;
  return `${value.slice(0, 8)}...${value.slice(-4)}`;
}

function formatDate(value?: string | null) {
  return value ? new Date(value).toLocaleString() : 'Not recorded';
}

function stateTone(value: string) {
  if (value === 'received') return { color: '#34c759', background: 'rgba(52, 199, 89, 0.12)', border: 'rgba(52, 199, 89, 0.32)' };
  if (value === 'needs_review') return { color: '#ffc107', background: 'rgba(255, 193, 7, 0.12)', border: 'rgba(255, 193, 7, 0.32)' };
  if (value === 'rejected') return { color: '#ff6b5f', background: 'rgba(255, 59, 48, 0.12)', border: 'rgba(255, 59, 48, 0.32)' };
  if (value === 'masked' || value === 'archived') return { color: '#c5c6c7', background: 'rgba(255, 255, 255, 0.05)', border: 'rgba(255, 255, 255, 0.12)' };
  return { color: '#45f3ff', background: 'rgba(69, 243, 255, 0.1)', border: 'rgba(69, 243, 255, 0.22)' };
}

function encodeRecordedValue(rawValue: string) {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return trimmed;
  }
}

function stringifyRecordedValue(value: unknown) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  return JSON.stringify(value, null, 2);
}

function toForm(evidence: EvidenceRecord): EvidenceFormState {
  return {
    runspec_id: evidence.runspec_id || '',
    arena_record_id: evidence.arena_record_id || '',
    evidence_type: evidence.evidence_type,
    quality_state: evidence.quality_state,
    display_label: evidence.display_label || '',
    source_note: evidence.source_note || '',
    user_note: evidence.user_note || '',
    safe_reference_label: evidence.safe_reference_label || '',
    masking_status: evidence.masking_status,
    sensitivity_label: evidence.sensitivity_label || '',
    retention_status: evidence.retention_status,
    storage_status: evidence.storage_status,
    user_attested: Boolean(evidence.user_attested),
    recorded_value: stringifyRecordedValue(evidence.recorded_value)
  };
}

export default function EvidenceRecordsPage() {
  const [records, setRecords] = useState<EvidenceRecord[]>([]);
  const [selected, setSelected] = useState<EvidenceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [acting, setActing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [qualityFilter, setQualityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [form, setForm] = useState<EvidenceFormState>(INITIAL_FORM);

  const loadRecords = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listEvidenceRecords({
        limit: 100,
        quality_state: qualityFilter,
        evidence_type: typeFilter
      });
      setRecords(data.items || []);
      setSelected((current) => {
        if (!current) return (data.items || [])[0] || null;
        return (data.items || []).find((item: EvidenceRecord) => item.id === current.id) || (data.items || [])[0] || null;
      });
    } catch {
      setError('Evidence records could not be loaded. No external execution was started.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [qualityFilter, typeFilter]);

  const selectedTone = selected ? stateTone(selected.quality_state) : stateTone('expected');

  const safeRecords = useMemo(() => records, [records]);

  const updateForm = <K extends keyof EvidenceFormState>(key: K, value: EvidenceFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const resetForm = () => {
    setEditing(false);
    setForm(INITIAL_FORM);
    setFormError(null);
  };

  const startEditing = () => {
    if (!selected) return;
    setEditing(true);
    setForm(toForm(selected));
    setFormError(null);
  };

  const buildCreatePayload = (): EvidenceRecordPayload => ({
    runspec_id: form.runspec_id.trim() || null,
    arena_record_id: form.arena_record_id.trim() || null,
    evidence_type: form.evidence_type,
    quality_state: form.quality_state,
    display_label: form.display_label.trim(),
    source_note: form.source_note.trim() || null,
    user_note: form.user_note.trim() || null,
    safe_reference_label: form.safe_reference_label.trim() || null,
    masking_status: form.masking_status,
    sensitivity_label: form.sensitivity_label.trim() || null,
    retention_status: form.retention_status,
    storage_status: form.storage_status,
    user_attested: form.user_attested,
    recorded_value: encodeRecordedValue(form.recorded_value)
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.display_label.trim()) {
      setFormError('Display Label is required.');
      return;
    }

    try {
      setSaving(true);
      setFormError(null);
      const payload = buildCreatePayload();
      const saved = editing && selected
        ? await updateEvidenceRecord(selected.id, {
            quality_state: payload.quality_state,
            display_label: payload.display_label,
            source_note: payload.source_note,
            user_note: payload.user_note,
            safe_reference_label: payload.safe_reference_label,
            masking_status: payload.masking_status,
            sensitivity_label: payload.sensitivity_label,
            retention_status: payload.retention_status,
            storage_status: payload.storage_status,
            user_attested: payload.user_attested,
            recorded_value: payload.recorded_value
          })
        : await createEvidenceRecord(payload);
      setSelected(saved);
      resetForm();
      await loadRecords();
    } catch {
      setFormError('Evidence record could not be saved. No external execution was started.');
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (action: 'archive' | 'mask' | 'reject') => {
    if (!selected) return;
    const copy = {
      archive: 'Archive this evidence record? LabLex will update the stored evidence state only.',
      mask: 'Mask this evidence record? LabLex will update the stored evidence state only.',
      reject: 'Reject this evidence record? LabLex will update the stored evidence state only.'
    }[action];
    if (!window.confirm(copy)) return;

    try {
      setActing(true);
      const updated = action === 'archive'
        ? await archiveEvidenceRecord(selected.id)
        : action === 'mask'
          ? await maskEvidenceRecord(selected.id)
          : await rejectEvidenceRecord(selected.id);
      setSelected(updated);
      await loadRecords();
    } catch {
      setError('Evidence action could not be completed. No external execution was started.');
    } finally {
      setActing(false);
    }
  };

  return (
    <Layout activeTab="evidence" showTenantBadge={false}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(360px, 0.75fr)', gap: '24px', alignItems: 'start' }}>
        <section style={{ display: 'grid', gap: '18px' }}>
          <div style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: 'flex-start', marginBottom: '14px' }}>
              <div>
                <h1 style={{ color: '#fff', fontSize: '24px', margin: '0 0 8px 0', fontWeight: 600 }}>Evidence Backpack</h1>
                <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0, maxWidth: '780px' }}>
                  Your Evidence Backpack keeps user-supplied references, notes, and recorded states for this journey.
                </p>
              </div>
              <button type="button" className="btn-primary" style={{ width: '170px', marginTop: 0 }} onClick={resetForm}>Manual Evidence</button>
            </div>
            <div style={{ color: '#a9f5f2', background: 'rgba(69, 243, 255, 0.06)', border: '1px solid rgba(69, 243, 255, 0.18)', borderRadius: '8px', padding: '12px 14px', fontSize: '13px', lineHeight: '1.6' }}>
              Manual Evidence Mode. Evidence is added by the user or organization.<br />
              External execution remains outside LabLex. LabLex records supplied evidence references and states only.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select className="form-input" value={qualityFilter} onChange={(event) => setQualityFilter(event.target.value)} style={{ width: '210px' }}>
              <option value="">All Quality States</option>
              {QUALITY_STATES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <select className="form-input" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} style={{ width: '230px' }}>
              <option value="">All Evidence Types</option>
              {EVIDENCE_TYPES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>

          {error && <div className="error-message" style={{ marginTop: 0 }}>{error}</div>}

          {loading ? (
            <div style={{ color: '#888', padding: '40px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}>Loading evidence records.</div>
          ) : safeRecords.length === 0 ? (
            <div style={{ color: '#888', padding: '46px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '8px', background: 'rgba(31, 40, 51, 0.24)' }}>
              <h3 style={{ color: '#fff', fontSize: '17px', margin: '0 0 8px 0' }}>No evidence records yet.</h3>
              <p style={{ margin: 0, fontSize: '13px' }}>Add user-supplied evidence references when available.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '8px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', background: 'rgba(31, 40, 51, 0.25)' }}>
                <thead>
                  <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                    <th style={{ textAlign: 'left', padding: '13px 14px', color: '#888', fontSize: '12px' }}>Display Label</th>
                    <th style={{ textAlign: 'left', padding: '13px 14px', color: '#888', fontSize: '12px' }}>Evidence Type</th>
                    <th style={{ textAlign: 'left', padding: '13px 14px', color: '#888', fontSize: '12px' }}>Quality State</th>
                    <th style={{ textAlign: 'left', padding: '13px 14px', color: '#888', fontSize: '12px' }}>Masking</th>
                    <th style={{ textAlign: 'left', padding: '13px 14px', color: '#888', fontSize: '12px' }}>Retention</th>
                    <th style={{ textAlign: 'left', padding: '13px 14px', color: '#888', fontSize: '12px' }}>Storage</th>
                    <th style={{ textAlign: 'left', padding: '13px 14px', color: '#888', fontSize: '12px' }}>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {safeRecords.map((record) => {
                    const tone = stateTone(record.quality_state);
                    return (
                      <tr key={record.id} onClick={() => { setSelected(record); setEditing(false); }} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', background: selected?.id === record.id ? 'rgba(69, 243, 255, 0.06)' : 'transparent' }}>
                        <td style={{ padding: '14px', color: '#fff', fontSize: '13px', minWidth: '220px' }}>
                          <strong>{record.display_label}</strong>
                          <div style={{ color: '#888', fontSize: '11px', marginTop: '5px' }}>Source Note: {preview(record.source_note)}</div>
                          <div style={{ color: '#888', fontSize: '11px', marginTop: '3px' }}>User Note: {preview(record.user_note)}</div>
                        </td>
                        <td style={{ padding: '14px', color: '#c5c6c7', fontSize: '12px', minWidth: '150px' }}>{optionLabel(EVIDENCE_TYPES, record.evidence_type)}</td>
                        <td style={{ padding: '14px', minWidth: '130px' }}><span style={{ color: tone.color, background: tone.background, border: `1px solid ${tone.border}`, borderRadius: '999px', padding: '3px 8px', fontSize: '11px', fontWeight: 700 }}>{optionLabel(QUALITY_STATES, record.quality_state)}</span></td>
                        <td style={{ padding: '14px', color: '#c5c6c7', fontSize: '12px' }}>{optionLabel(MASKING_STATUSES, record.masking_status)}</td>
                        <td style={{ padding: '14px', color: '#c5c6c7', fontSize: '12px' }}>{optionLabel(RETENTION_STATUSES, record.retention_status)}</td>
                        <td style={{ padding: '14px', color: '#c5c6c7', fontSize: '12px' }}>{optionLabel(STORAGE_STATUSES, record.storage_status)}</td>
                        <td style={{ padding: '14px', color: '#888', fontSize: '12px', minWidth: '150px' }}>{formatDate(record.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside style={{ display: 'grid', gap: '18px', position: 'sticky', top: '20px' }}>
          <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px' }}>
            {selected ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <span style={{ color: '#66fcf1', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>{optionLabel(EVIDENCE_TYPES, selected.evidence_type)}</span>
                    <h2 style={{ color: '#fff', margin: '8px 0 8px 0', fontSize: '20px' }}>{selected.display_label}</h2>
                  </div>
                  <span style={{ color: selectedTone.color, background: selectedTone.background, border: `1px solid ${selectedTone.border}`, borderRadius: '999px', padding: '3px 9px', fontSize: '11px', fontWeight: 700 }}>{optionLabel(QUALITY_STATES, selected.quality_state)}</span>
                </div>
                <p style={{ color: '#a9f5f2', fontSize: '12px', lineHeight: '1.6', margin: '0 0 14px 0' }}>External execution remains outside LabLex.</p>
                <div style={{ display: 'grid', gap: '10px', color: '#c5c6c7', fontSize: '12px', marginBottom: '18px' }}>
                  <div>Safe Reference Label: <strong style={{ color: '#fff' }}>{selected.safe_reference_label || 'Not set'}</strong></div>
                  <div>Sensitivity Label: <strong style={{ color: '#fff' }}>{selected.sensitivity_label || 'Not set'}</strong></div>
                  <div>Masking Status: <strong style={{ color: '#fff' }}>{optionLabel(MASKING_STATUSES, selected.masking_status)}</strong></div>
                  <div>Retention Status: <strong style={{ color: '#fff' }}>{optionLabel(RETENTION_STATUSES, selected.retention_status)}</strong></div>
                  <div>Storage Status: <strong style={{ color: '#fff' }}>{optionLabel(STORAGE_STATUSES, selected.storage_status)}</strong></div>
                  <div>Session Shell Reference: <strong style={{ color: '#fff' }}>{compactRef(selected.runspec_id)}</strong></div>
                  <div>Arena Record Reference: <strong style={{ color: '#fff' }}>{compactRef(selected.arena_record_id)}</strong></div>
                  <div>Created: <strong style={{ color: '#fff' }}>{formatDate(selected.created_at)}</strong></div>
                  <div>Updated: <strong style={{ color: '#fff' }}>{formatDate(selected.updated_at)}</strong></div>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px', display: 'grid', gap: '12px', marginBottom: '18px' }}>
                  <div>
                    <div style={{ color: '#888', fontSize: '11px', marginBottom: '5px' }}>Source Note</div>
                    <div style={{ color: '#fff', fontSize: '13px', lineHeight: '1.6' }}>{selected.source_note || 'No source note added.'}</div>
                  </div>
                  <div>
                    <div style={{ color: '#888', fontSize: '11px', marginBottom: '5px' }}>User Note</div>
                    <div style={{ color: '#fff', fontSize: '13px', lineHeight: '1.6' }}>{selected.user_note || 'No user note added.'}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button type="button" className="btn-primary" style={{ width: '100%', marginTop: 0 }} onClick={startEditing}>Edit Evidence</button>
                  <button type="button" className="btn-logout" style={{ width: '100%' }} onClick={() => handleAction('archive')} disabled={acting}>Archive Evidence</button>
                  <button type="button" className="btn-logout" style={{ width: '100%' }} onClick={() => handleAction('mask')} disabled={acting}>Mask Evidence</button>
                  <button type="button" className="btn-logout" style={{ width: '100%', borderColor: 'rgba(255,59,48,0.35)', color: '#ff6b5f' }} onClick={() => handleAction('reject')} disabled={acting}>Reject Evidence</button>
                </div>
              </>
            ) : (
              <>
                <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 8px 0' }}>Evidence Details</h2>
                <p style={{ color: '#888', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>Select an evidence record to inspect supplied references, notes, and recorded states.</p>
              </>
            )}
          </section>

          <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', padding: '22px' }}>
            <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 6px 0' }}>{editing ? 'Update Evidence Record' : 'Create Evidence Record'}</h2>
            <p style={{ color: '#888', fontSize: '12px', lineHeight: '1.6', margin: '0 0 16px 0' }}>Manual Evidence Mode. Evidence is added by the user or organization.</p>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
              {!editing && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Session Shell Reference</label>
                    <input className="form-input" value={form.runspec_id} onChange={(event) => updateForm('runspec_id', event.target.value)} placeholder="Optional safe reference" />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Arena Record Reference</label>
                    <input className="form-input" value={form.arena_record_id} onChange={(event) => updateForm('arena_record_id', event.target.value)} placeholder="Optional safe reference" />
                  </div>
                </div>
              )}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Display Label</label>
                <input className="form-input" value={form.display_label} onChange={(event) => updateForm('display_label', event.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Evidence Type</label>
                  <select className="form-input" value={form.evidence_type} onChange={(event) => updateForm('evidence_type', event.target.value as EvidenceRecordType)} disabled={editing}>
                    {EVIDENCE_TYPES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Quality State</label>
                  <select className="form-input" value={form.quality_state} onChange={(event) => updateForm('quality_state', event.target.value as EvidenceQualityState)}>
                    {QUALITY_STATES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Safe Reference Label</label>
                <input className="form-input" value={form.safe_reference_label} onChange={(event) => updateForm('safe_reference_label', event.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Masking Status</label>
                  <select className="form-input" value={form.masking_status} onChange={(event) => updateForm('masking_status', event.target.value as EvidenceMaskingStatus)}>
                    {MASKING_STATUSES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Sensitivity Label</label>
                  <input className="form-input" value={form.sensitivity_label} onChange={(event) => updateForm('sensitivity_label', event.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Retention Status</label>
                  <select className="form-input" value={form.retention_status} onChange={(event) => updateForm('retention_status', event.target.value as EvidenceRetentionStatus)}>
                    {RETENTION_STATUSES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Storage Status</label>
                  <select className="form-input" value={form.storage_status} onChange={(event) => updateForm('storage_status', event.target.value as EvidenceStorageStatus)}>
                    {STORAGE_STATUSES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Source Note</label>
                <textarea className="form-input" value={form.source_note} onChange={(event) => updateForm('source_note', event.target.value)} rows={2} style={{ resize: 'vertical', fontFamily: 'inherit' }} />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">User Note</label>
                <textarea className="form-input" value={form.user_note} onChange={(event) => updateForm('user_note', event.target.value)} rows={2} style={{ resize: 'vertical', fontFamily: 'inherit' }} />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Recorded Value JSON</label>
                <textarea className="form-input" value={form.recorded_value} onChange={(event) => updateForm('recorded_value', event.target.value)} rows={3} style={{ resize: 'vertical', fontFamily: 'monospace' }} placeholder={'{"observation":"user supplied value"}'} />
              </div>
              <label style={{ color: '#c5c6c7', fontSize: '12px' }}>
                <input type="checkbox" checked={form.user_attested} onChange={(event) => updateForm('user_attested', event.target.checked)} style={{ marginRight: '8px' }} />
                User Attested
              </label>
              {formError && <div className="error-message" style={{ marginTop: 0 }}>{formError}</div>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn-logout" style={{ width: '110px' }} onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ width: '180px', marginTop: 0 }} disabled={saving}>{saving ? 'Saving...' : editing ? 'Update Evidence' : 'Create Evidence'}</button>
              </div>
            </form>
          </section>
        </aside>
      </div>
    </Layout>
  );
}
