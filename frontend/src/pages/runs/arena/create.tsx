import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import {
  ArenaRecord,
  ArenaRecordPayload,
  ArenaRecordStatus,
  ArenaVisibility,
  createArenaRecord,
  EvidenceRequirementPayload,
  ExpectedResultFieldPayload,
  getArenaRecord,
  updateArenaRecord
} from '../../../services/api';

const ARENA_TYPES = [
  { value: 'competition', label: 'Competition' },
  { value: 'benchmark', label: 'Benchmark' },
  { value: 'game_interactive_arena', label: 'Interactive Arena' },
  { value: 'external_tool_output', label: 'External Output' },
  { value: 'human_review', label: 'Human Review' },
  { value: 'custom_arena', label: 'Custom Arena' },
  { value: 'manual_evidence_only', label: 'Manual Evidence Only' }
];

const EVIDENCE_TYPES = [
  { value: 'file_reference', label: 'File Reference' },
  { value: 'screenshot_reference', label: 'Screenshot Reference' },
  { value: 'external_link_reference', label: 'External Link Reference' },
  { value: 'manual_score_entry', label: 'Manual Metric Entry' },
  { value: 'exported_tool_output_reference', label: 'Exported Output Reference' },
  { value: 'attestation_note', label: 'Evidence Statement Note' },
  { value: 'reviewer_note', label: 'Reviewer Note' },
  { value: 'text_note', label: 'Text Note' }
];

const VALUE_TYPES = [
  { value: 'numeric', label: 'Numeric' },
  { value: 'text', label: 'Text' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'categorical', label: 'Categorical' },
  { value: 'file_reference', label: 'File Reference' },
  { value: 'link_reference', label: 'Link Reference' }
];

const METRIC_DIRECTIONS = [
  { value: 'higher_is_better', label: 'Higher Is Better' },
  { value: 'lower_is_better', label: 'Lower Is Better' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'not_comparable', label: 'Not Comparable' }
];

function emptyEvidence(displayOrder: number): EvidenceRequirementPayload {
  return {
    evidence_label: '',
    evidence_type: 'file_reference',
    description: '',
    required: true,
    source_reference_required: false,
    manual_evidence_mode: true,
    display_order: displayOrder
  };
}

function emptyResultField(displayPriority: number): ExpectedResultFieldPayload {
  return {
    field_label: '',
    value_type: 'numeric',
    required: true,
    description: '',
    metric_direction: 'not_comparable',
    display_priority: displayPriority
  };
}

function textNote(value: string) {
  const trimmed = value.trim();
  return trimmed ? { note: trimmed } : null;
}

function stringifyNote(value: unknown) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'note' in value) {
    return String((value as { note?: unknown }).note || '');
  }
  return JSON.stringify(value);
}

export default function CreateArena() {
  const router = useRouter();
  const arenaId = typeof router.query.id === 'string' ? router.query.id : null;
  const isEditing = Boolean(arenaId);

  const [name, setName] = useState('');
  const [arenaType, setArenaType] = useState('benchmark');
  const [sourceName, setSourceName] = useState('');
  const [sourceReference, setSourceReference] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ArenaRecordStatus>('draft');
  const [visibility, setVisibility] = useState<ArenaVisibility>('private');
  const [evidenceRows, setEvidenceRows] = useState<EvidenceRequirementPayload[]>([emptyEvidence(0)]);
  const [resultRows, setResultRows] = useState<ExpectedResultFieldPayload[]>([emptyResultField(0)]);
  const [compatibilityNotes, setCompatibilityNotes] = useState('');
  const [governanceNotes, setGovernanceNotes] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!arenaId) return;

    const loadArena = async () => {
      try {
        setLoading(true);
        setError(null);
        const arena: ArenaRecord = await getArenaRecord(arenaId);
        setName(arena.name || '');
        setArenaType(arena.arena_type || 'benchmark');
        setSourceName(arena.source_name || '');
        setSourceReference(arena.source_reference || '');
        setDescription(arena.description || '');
        setStatus((arena.status as ArenaRecordStatus) || 'draft');
        setVisibility((arena.visibility as ArenaVisibility) || 'private');
        setEvidenceRows(arena.evidence_requirements?.length ? arena.evidence_requirements.map((item, index) => ({ ...item, display_order: index })) : [emptyEvidence(0)]);
        setResultRows(arena.expected_result_fields?.length ? arena.expected_result_fields.map((item, index) => ({ ...item, display_priority: index })) : [emptyResultField(0)]);
        setCompatibilityNotes(stringifyNote(arena.compatibility_notes));
        setGovernanceNotes(stringifyNote(arena.governance_metadata));
      } catch (err: any) {
        setError(err.message || 'Arena Record could not be loaded.');
      } finally {
        setLoading(false);
      }
    };

    loadArena();
  }, [arenaId]);

  const updateEvidence = (index: number, patch: Partial<EvidenceRequirementPayload>) => {
    setEvidenceRows((rows) => rows.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row));
  };

  const updateResultField = (index: number, patch: Partial<ExpectedResultFieldPayload>) => {
    setResultRows((rows) => rows.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row));
  };

  const addEvidenceRow = () => setEvidenceRows((rows) => [...rows, emptyEvidence(rows.length)]);
  const addResultRow = () => setResultRows((rows) => [...rows, emptyResultField(rows.length)]);

  const removeEvidenceRow = (index: number) => {
    setEvidenceRows((rows) => rows.length === 1 ? rows : rows.filter((_, rowIndex) => rowIndex !== index).map((row, rowIndex) => ({ ...row, display_order: rowIndex })));
  };

  const removeResultRow = (index: number) => {
    setResultRows((rows) => rows.length === 1 ? rows : rows.filter((_, rowIndex) => rowIndex !== index).map((row, rowIndex) => ({ ...row, display_priority: rowIndex })));
  };

  const buildPayload = (): ArenaRecordPayload => {
    const evidence = evidenceRows
      .filter((row) => row.evidence_label.trim())
      .map((row, index) => ({
        evidence_label: row.evidence_label.trim(),
        evidence_type: row.evidence_type,
        description: row.description?.trim() || null,
        required: row.required,
        source_reference_required: row.source_reference_required,
        manual_evidence_mode: row.manual_evidence_mode,
        example_source_note: row.example_source_note?.trim() || null,
        governance_note: row.governance_note?.trim() || null,
        sensitivity_label: row.sensitivity_label?.trim() || null,
        display_order: index
      }));

    const resultFields = resultRows
      .filter((row) => row.field_label.trim())
      .map((row, index) => ({
        field_label: row.field_label.trim(),
        value_type: row.value_type,
        required: row.required,
        description: row.description?.trim() || null,
        metric_direction: row.metric_direction,
        units: row.units?.trim() || null,
        comparability_group: row.comparability_group?.trim() || null,
        source_evidence_label: row.source_evidence_label?.trim() || null,
        display_priority: index,
        limitations_note: row.limitations_note?.trim() || null
      }));

    return {
      name: name.trim(),
      arena_type: arenaType,
      source_name: sourceName.trim() || null,
      source_reference: sourceReference.trim() || null,
      description: description.trim() || null,
      compatibility_notes: textNote(compatibilityNotes),
      governance_metadata: textNote(governanceNotes),
      visibility,
      status,
      evidence_requirements: evidence,
      expected_result_fields: resultFields
    };
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Arena Name is required.');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      const payload = buildPayload();
      const saved = arenaId ? await updateArenaRecord(arenaId, payload) : await createArenaRecord(payload);
      router.push(`/runs/arena/${saved.id}`);
    } catch (err: any) {
      setError(err.message || 'Arena Record could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout activeTab="create-run">
      <div style={{ marginBottom: '22px' }}>
        <h1 style={{ color: '#fff', fontSize: '24px', fontWeight: 600, margin: '0 0 8px 0' }}>{isEditing ? 'Edit Arena Record' : 'Add Arena Record'}</h1>
        <p style={{ color: '#c5c6c7', fontSize: '13px', margin: 0, lineHeight: '1.6', maxWidth: '860px' }}>
          This creates or updates a descriptive Arena Record. External execution remains outside LabLex. Manual Evidence Mode is the default intake posture.
        </p>
      </div>

      {error && <div style={{ color: '#ff3b30', background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.25)', borderRadius: '8px', padding: '12px 16px', marginBottom: '18px', fontSize: '13px' }}>{error}</div>}
      {loading ? (
        <div style={{ color: '#888', padding: '40px', textAlign: 'center' }}>Loading Arena Record...</div>
      ) : (
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '20px' }}>
          <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 18px 0', fontWeight: 600 }}>Record Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Arena Name</label>
                <input className="form-input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Descriptive record name" required />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Arena Type</label>
                <select className="form-input" value={arenaType} onChange={(event) => setArenaType(event.target.value)}>
                  {ARENA_TYPES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Status</label>
                <select className="form-input" value={status} onChange={(event) => setStatus(event.target.value as ArenaRecordStatus)}>
                  <option value="draft">Draft</option>
                  <option value="incomplete">Incomplete</option>
                  <option value="ready">Ready</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Visibility</label>
                <select className="form-input" value={visibility} onChange={(event) => setVisibility(event.target.value as ArenaVisibility)}>
                  <option value="private">Private</option>
                  <option value="team">Team</option>
                  <option value="organization">Organization</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Source Name</label>
                <input className="form-input" value={sourceName} onChange={(event) => setSourceName(event.target.value)} placeholder="Optional source label" />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Source Reference</label>
                <input className="form-input" value={sourceReference} onChange={(event) => setSourceReference(event.target.value)} placeholder="Optional reference link or citation" />
              </div>
            </div>
            <div className="form-group" style={{ margin: '16px 0 0 0' }}>
              <label className="form-label">Description</label>
              <textarea className="form-input" value={description} onChange={(event) => setDescription(event.target.value)} rows={4} style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit' }} placeholder="Describe what this Arena Record represents." />
            </div>
          </section>

          <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '8px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={{ color: '#fff', fontSize: '18px', margin: '0 0 4px 0', fontWeight: 600 }}>Evidence Requirements</h2>
                <p style={{ color: '#888', fontSize: '12px', margin: 0 }}>Evidence will be added later.</p>
              </div>
              <button type="button" className="btn-primary" style={{ width: '170px', marginTop: 0 }} onClick={addEvidenceRow}>Add Requirement</button>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              {evidenceRows.map((row, index) => (
                <div key={index} style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '14px', display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 1fr) 190px 130px', gap: '12px' }}>
                    <input className="form-input" value={row.evidence_label} onChange={(event) => updateEvidence(index, { evidence_label: event.target.value })} placeholder="Evidence label" />
                    <select className="form-input" value={row.evidence_type} onChange={(event) => updateEvidence(index, { evidence_type: event.target.value })}>
                      {EVIDENCE_TYPES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    <button type="button" className="btn-logout" onClick={() => removeEvidenceRow(index)}>Remove</button>
                  </div>
                  <textarea className="form-input" value={row.description || ''} onChange={(event) => updateEvidence(index, { description: event.target.value })} rows={2} style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit' }} placeholder="Requirement description" />
                  <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', color: '#c5c6c7', fontSize: '12px' }}>
                    <label><input type="checkbox" checked={row.required} onChange={(event) => updateEvidence(index, { required: event.target.checked })} style={{ marginRight: '8px' }} />Required</label>
                    <label><input type="checkbox" checked={row.manual_evidence_mode} onChange={(event) => updateEvidence(index, { manual_evidence_mode: event.target.checked })} style={{ marginRight: '8px' }} />Manual Evidence Mode</label>
                    <label><input type="checkbox" checked={row.source_reference_required} onChange={(event) => updateEvidence(index, { source_reference_required: event.target.checked })} style={{ marginRight: '8px' }} />Source Reference Required</label>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '8px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ color: '#fff', fontSize: '18px', margin: 0, fontWeight: 600 }}>Expected Result Fields</h2>
              <button type="button" className="btn-primary" style={{ width: '150px', marginTop: 0 }} onClick={addResultRow}>Add Field</button>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              {resultRows.map((row, index) => (
                <div key={index} style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '14px', display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 1fr) 150px 190px 120px', gap: '12px' }}>
                    <input className="form-input" value={row.field_label} onChange={(event) => updateResultField(index, { field_label: event.target.value })} placeholder="Field label" />
                    <select className="form-input" value={row.value_type} onChange={(event) => updateResultField(index, { value_type: event.target.value })}>
                      {VALUE_TYPES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    <select className="form-input" value={row.metric_direction} onChange={(event) => updateResultField(index, { metric_direction: event.target.value })}>
                      {METRIC_DIRECTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    <button type="button" className="btn-logout" onClick={() => removeResultRow(index)}>Remove</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '160px minmax(180px, 1fr)', gap: '12px' }}>
                    <input className="form-input" value={row.units || ''} onChange={(event) => updateResultField(index, { units: event.target.value })} placeholder="Units" />
                    <input className="form-input" value={row.comparability_group || ''} onChange={(event) => updateResultField(index, { comparability_group: event.target.value })} placeholder="Comparability group" />
                  </div>
                  <textarea className="form-input" value={row.description || ''} onChange={(event) => updateResultField(index, { description: event.target.value })} rows={2} style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit' }} placeholder="Field description" />
                  <label style={{ color: '#c5c6c7', fontSize: '12px' }}><input type="checkbox" checked={row.required} onChange={(event) => updateResultField(index, { required: event.target.checked })} style={{ marginRight: '8px' }} />Required</label>
                </div>
              ))}
            </div>
          </section>

          <section style={{ border: '1px solid rgba(69, 243, 255, 0.14)', borderRadius: '8px', overflow: 'hidden' }}>
            <button type="button" onClick={() => setShowAdvanced(!showAdvanced)} style={{ width: '100%', background: 'rgba(31, 40, 51, 0.8)', color: '#45f3ff', border: 'none', padding: '14px 18px', textAlign: 'left', cursor: 'pointer', fontWeight: 600 }}>
              {showAdvanced ? 'Hide' : 'Show'} Advanced Details
            </button>
            {showAdvanced && (
              <div style={{ display: 'grid', gap: '14px', padding: '18px', background: 'rgba(11, 12, 16, 0.35)' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Compatibility Notes</label>
                  <textarea className="form-input" value={compatibilityNotes} onChange={(event) => setCompatibilityNotes(event.target.value)} rows={3} style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit' }} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Governance Notes</label>
                  <textarea className="form-input" value={governanceNotes} onChange={(event) => setGovernanceNotes(event.target.value)} rows={3} style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit' }} />
                </div>
              </div>
            )}
          </section>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn-logout" style={{ width: '120px' }} onClick={() => router.push('/runs/arena/select')}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ width: '210px', marginTop: 0 }} disabled={saving}>{saving ? 'Saving...' : 'Save Arena Record'}</button>
          </div>
        </form>
      )}
    </Layout>
  );
}
