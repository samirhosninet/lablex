const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function loginUser(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error?.message || 'Login failed.');
  }

  localStorage.setItem('lablex_token', data.access_token);
  localStorage.setItem('lablex_role', data.role);

  return data;
}

export function logoutUser() {
  localStorage.removeItem('lablex_token');
  localStorage.removeItem('lablex_role');
}

export function getAuthToken() {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('lablex_token');
  }
  return null;
}


export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await res.json();

  if (!res.ok) {
    const error = new Error(data.error?.message || 'Request failed.');
    (error as any).code = data.error?.code;
    (error as any).details = data.error?.details;
    throw error;
  }

  return data;
}

export async function recordRunEvidence(runId: string, payload: any) {
  return await fetchWithAuth(`/api/v1/runs/${runId}/evidence`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function getRunResults(runId: string) {
  return await fetchWithAuth(`/api/v1/runs/${runId}/results`);
}

export async function getRunAuditTrail(runId: string, limit: number = 10) {
  return await fetchWithAuth(`/api/v1/audit-logs?resource_id=${runId}&limit=${limit}`);
}

export async function getGovernanceAuditTrail(limit: number = 25) {
  return await fetchWithAuth(`/api/v1/audit-logs?limit=${limit}`);
}

export async function createArenaComparison(runIds: string[], name?: string) {
  return await fetchWithAuth(`/api/v1/comparisons/arena`, {
    method: 'POST',
    body: JSON.stringify({ run_ids: runIds, name })
  });
}

export async function getArenaComparison(id: string) {
  return await fetchWithAuth(`/api/v1/comparisons/arena/${id}`);
}

export async function listCompletedRuns() {
  const data = await fetchWithAuth(`/api/v1/runs?limit=100`);
  return {
    ...data,
    items: data.items.filter((r: any) => r.status === 'completed')
  };
}

export async function getRun(runId: string) {
  return await fetchWithAuth(`/api/v1/runs/${runId}`);
}

export type ArenaRecordStatus = 'draft' | 'incomplete' | 'ready' | 'archived';
export type ArenaVisibility = 'private' | 'team' | 'organization' | 'archived';

export interface EvidenceRequirementPayload {
  evidence_label: string;
  evidence_type: string;
  description?: string | null;
  required: boolean;
  accepted_formats?: unknown;
  source_reference_required: boolean;
  manual_evidence_mode: boolean;
  example_source_note?: string | null;
  governance_note?: string | null;
  sensitivity_label?: string | null;
  display_order: number;
}

export interface ExpectedResultFieldPayload {
  field_label: string;
  value_type: string;
  required: boolean;
  description?: string | null;
  metric_direction: string;
  units?: string | null;
  comparability_group?: string | null;
  source_evidence_label?: string | null;
  display_priority: number;
  limitations_note?: string | null;
}

export interface ArenaRecordPayload {
  name: string;
  arena_type: string;
  source_name?: string | null;
  source_reference?: string | null;
  description?: string | null;
  compatibility_notes?: unknown;
  governance_metadata?: unknown;
  visibility: ArenaVisibility;
  status: ArenaRecordStatus;
  evidence_requirements: EvidenceRequirementPayload[];
  expected_result_fields: ExpectedResultFieldPayload[];
}

export interface ArenaRecord extends ArenaRecordPayload {
  id: string;
  created_at?: string | null;
  updated_at?: string | null;
  archived_at?: string | null;
}

export interface ArenaRecordSummary {
  id: string;
  name: string;
  arena_type: string;
  source_name?: string | null;
  source_reference?: string | null;
  description?: string | null;
  visibility: string;
  status: string;
  created_at?: string | null;
  updated_at?: string | null;
  archived_at?: string | null;
}

export interface ArenaRecordList {
  items: ArenaRecordSummary[];
  total_count: number;
  skip: number;
  limit: number;
}

export interface ArenaReadiness {
  status: 'ready' | 'incomplete' | 'blocked' | 'archived';
  blockers: string[];
  warnings: string[];
  info: string[];
  comparable: boolean;
  can_create_session_shell: boolean;
}

export async function listArenaRecords(params: { status?: string; skip?: number; limit?: number } = {}): Promise<ArenaRecordList> {
  const search = new URLSearchParams();
  if (params.status) search.set('status', params.status);
  if (params.skip !== undefined) search.set('skip', String(params.skip));
  if (params.limit !== undefined) search.set('limit', String(params.limit));
  const query = search.toString();
  return await fetchWithAuth(`/api/v1/arena-records${query ? `?${query}` : ''}`);
}

export async function getArenaRecord(arenaId: string): Promise<ArenaRecord> {
  return await fetchWithAuth(`/api/v1/arena-records/${arenaId}`);
}

export async function createArenaRecord(payload: ArenaRecordPayload): Promise<ArenaRecord> {
  return await fetchWithAuth('/api/v1/arena-records', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function updateArenaRecord(arenaId: string, payload: ArenaRecordPayload): Promise<ArenaRecord> {
  return await fetchWithAuth(`/api/v1/arena-records/${arenaId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export async function getArenaReadiness(arenaId: string): Promise<ArenaReadiness> {
  return await fetchWithAuth(`/api/v1/arena-records/${arenaId}/readiness`);
}

export type EvidenceRecordType =
  | 'screenshot_reference'
  | 'file_reference'
  | 'link_reference'
  | 'text_note'
  | 'manual_result_value'
  | 'user_attested_observation'
  | 'barrier_note'
  | 'source_reference';

export type EvidenceQualityState = 'expected' | 'missing' | 'received' | 'needs_review' | 'rejected' | 'masked' | 'archived';
export type EvidenceMaskingStatus = 'not_masked' | 'masked' | 'redacted';
export type EvidenceRetentionStatus = 'active' | 'archived' | 'expired' | 'deleted';
export type EvidenceStorageStatus = 'referenced' | 'active' | 'archived' | 'expired' | 'deleted';

export interface EvidenceRecordPayload {
  runspec_id?: string | null;
  arena_record_id?: string | null;
  evidence_type: EvidenceRecordType;
  quality_state: EvidenceQualityState;
  display_label: string;
  source_note?: string | null;
  user_note?: string | null;
  safe_reference_label?: string | null;
  masking_status: EvidenceMaskingStatus;
  sensitivity_label?: string | null;
  retention_status: EvidenceRetentionStatus;
  storage_status: EvidenceStorageStatus;
  user_attested: boolean;
  recorded_value?: unknown;
}

export interface EvidenceRecordUpdatePayload {
  quality_state?: EvidenceQualityState;
  display_label?: string;
  source_note?: string | null;
  user_note?: string | null;
  safe_reference_label?: string | null;
  masking_status?: EvidenceMaskingStatus;
  sensitivity_label?: string | null;
  retention_status?: EvidenceRetentionStatus;
  storage_status?: EvidenceStorageStatus;
  user_attested?: boolean;
  recorded_value?: unknown;
}

export interface EvidenceRecord extends EvidenceRecordPayload {
  id: string;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface EvidenceRecordList {
  items: EvidenceRecord[];
  total_count: number;
  skip: number;
  limit: number;
}

export async function listEvidenceRecords(params: Record<string, string | number | undefined> = {}): Promise<EvidenceRecordList> {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') search.set(key, String(value));
  });
  const query = search.toString();
  return await fetchWithAuth(`/api/v1/evidence-records${query ? `?${query}` : ''}`);
}

export async function createEvidenceRecord(payload: EvidenceRecordPayload): Promise<EvidenceRecord> {
  return await fetchWithAuth('/api/v1/evidence-records', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function updateEvidenceRecord(evidenceId: string, payload: EvidenceRecordUpdatePayload): Promise<EvidenceRecord> {
  return await fetchWithAuth(`/api/v1/evidence-records/${evidenceId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export async function archiveEvidenceRecord(evidenceId: string): Promise<EvidenceRecord> {
  return await fetchWithAuth(`/api/v1/evidence-records/${evidenceId}/archive`, { method: 'POST' });
}

export async function maskEvidenceRecord(evidenceId: string): Promise<EvidenceRecord> {
  return await fetchWithAuth(`/api/v1/evidence-records/${evidenceId}/mask`, { method: 'POST' });
}

export async function rejectEvidenceRecord(evidenceId: string): Promise<EvidenceRecord> {
  return await fetchWithAuth(`/api/v1/evidence-records/${evidenceId}/reject`, { method: 'POST' });
}
