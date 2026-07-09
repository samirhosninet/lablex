import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { recordRunEvidence, getRunResults, getRunAuditTrail, fetchWithAuth } from '../../services/api';

interface EventPayload {
  run_id: string;
  status: string;
  progress: number;
  message: string;
  metrics_preview?: any;
  timestamp: string;
}

interface SampleItem {
  sample_id: string;
  input_text: string;
  expected_output: string;
  output_text: string;
  error_message: string | null;
  metrics: any;
  latency_ms: number;
  status: string;
}

interface SampleInputRow {
  sample_id: string;
  input_text: string;
  expected_output: string;
  output_text: string;
  latency_ms: string;
  status: string;
  metrics: Record<string, string>;
}

const statusDisplayLabels: Record<string, string> = {
  completed: 'Evidence Recorded',
  failed: 'Needs Review',
  normalization_failed: 'Normalization Needs Review',
  schema_mismatch: 'Schema Needs Review',
  pending_evidence: 'Awaiting Evidence',
  queued: 'Awaiting Review State',
  running: 'Review State Pending'
};

const getStatusDisplayLabel = (status: string) => {
  const normalizedStatus = status?.toLowerCase();
  return statusDisplayLabels[normalizedStatus] || 'Review State Pending';
};

export default function RunDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [status, setStatus] = useState<string>('queued');
  const [progress, setProgress] = useState<number>(0);
  const [message, setMessage] = useState<string>('Initializing session activity...');
  const [eventLogs, setEventLogs] = useState<string[]>([]);
  const [resultsData, setResultsData] = useState<any>(null);
  
  // Challenge manifest config
  const [runspecId, setRunspecId] = useState<string | null>(null);
  const [runspecData, setRunspecData] = useState<any>(null);
  const [declaredMetrics, setDeclaredMetrics] = useState<Record<string, any> | null>(null);
  const [metricsLoadError, setMetricsLoadError] = useState<string | null>(null);

  // Governance Activity Preview
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(true);

  // Evidence Form States
  const [metricsInputs, setMetricsInputs] = useState<Record<string, string>>({});
  const [publicScore, setPublicScore] = useState('');
  const [privateScore, setPrivateScore] = useState('');
  const [externalPositionReference, setExternalPositionReference] = useState('');
  const [evidencePackageId, setEvidencePackageId] = useState('');
  const [evidenceReturnedAt, setEvidenceReturnedAt] = useState('');
  const [notes, setNotes] = useState('');
  const [attestationAccepted, setAttestationAccepted] = useState(false);
  const [fileRefs, setFileRefs] = useState('');
  const [screenshotRefs, setScreenshotRefs] = useState('');
  const attestationText = "I confirm these values were recorded from external evidence and comply with the governance criteria.";

  // Optional advanced samples rows
  const [samples, setSamples] = useState<SampleInputRow[]>([]);

  const eventSourceRef = useRef<EventSource | null>(null);

  const loadFinalResults = async () => {
    try {
      const data = await getRunResults(id as string);
      setResultsData(data);
    } catch (err) {
      console.error('Failed to fetch results', err);
    }
  };

  const loadAuditTrail = async () => {
    if (!id) return;
    try {
      setLoadingAudit(true);
      const data = await getRunAuditTrail(id as string, 10);
      setAuditLogs(data.items || []);
    } catch (err) {
      console.error('Failed to load audit logs', err);
    } finally {
      setLoadingAudit(false);
    }
  };

  const loadChallengeMetadata = async (rsId: string) => {
    try {
      const rsData = await fetchWithAuth(`/api/v1/runspecs/${rsId}`);
      setRunspecData(rsData);
      const challengeSnap = rsData.snapshots?.benchmark;
      if (challengeSnap && challengeSnap.metrics) {
        setDeclaredMetrics(challengeSnap.metrics);
        // Initialize inputs
        const initialInputs: Record<string, string> = {};
        Object.keys(challengeSnap.metrics).forEach((k) => {
          initialInputs[k] = '';
        });
        setMetricsInputs(initialInputs);
      } else {
        setMetricsLoadError('Challenge metric contract is incomplete. No metrics declared in Challenge metadata.');
      }
    } catch (err: any) {
      console.error('Failed to load challenge metadata', err);
      setMetricsLoadError('Failed to load challenge metric definitions.');
    }
  };

  useEffect(() => {
    if (!id) return;

    let es: EventSource | null = null;
    loadAuditTrail();

    const connectSSE = async (runspecId: string) => {
      try {
        const tokenRes = await fetchWithAuth(`/api/v1/runs/${id}/stream-token`, {
          method: 'POST'
        });
        const streamToken = tokenRes.stream_token;
        
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const sseUrl = `${API_URL}/api/v1/runs/${id}/events?stream_token=${streamToken}`;
        
        es = new EventSource(sseUrl);
        eventSourceRef.current = es;

        es.onopen = () => {
          setEventLogs((prev) => [...prev, `[Session Activity] Connected.`]);
        };

        es.onmessage = (event) => {
          try {
            const payload: EventPayload = JSON.parse(event.data);
            setStatus(payload.status);
            setProgress(payload.progress);
            setMessage(payload.message);
            setEventLogs((prev) => [...prev, `[${new Date(payload.timestamp).toLocaleTimeString()}] ${payload.message}`]);
            
            if (['completed', 'failed', 'normalization_failed'].includes(payload.status)) {
              if (es) es.close();
              loadFinalResults();
              loadAuditTrail();
            } else if (payload.status === 'PENDING_EVIDENCE') {
              if (es) es.close();
              loadChallengeMetadata(runspecId);
            }
          } catch (err) {
            console.error('Error parsing progress stream event data', err);
          }
        };

        es.onerror = (err) => {
          console.error('Progress stream error:', err);
          if (es) es.close();
          setEventLogs((prev) => [...prev, `[Session Activity] Connection interrupted. Checking status manually...`]);
          setTimeout(loadInitialStatus, 2000);
        };
      } catch (err) {
        console.error('Error setting up live progress stream:', err);
        setEventLogs((prev) => [...prev, `[Session Activity] Could not open live activity. Checking status manually...`]);
      }
    };

    const loadInitialStatus = async () => {
      try {
        const runData = await fetchWithAuth(`/api/v1/runs/${id}`);
        setStatus(runData.status);
        setRunspecId(runData.runspec_id);
        
        if (runData.runspec_id) {
          loadChallengeMetadata(runData.runspec_id);
        }
        
        if (['completed', 'failed', 'normalization_failed'].includes(runData.status)) {
          setProgress(100);
          setMessage('Session finished.');
          loadFinalResults();
          return;
        }

        if (runData.status === 'PENDING_EVIDENCE') {
          setProgress(50);
          setMessage('Awaiting manual evidence.');
          return;
        }

        connectSSE(runData.runspec_id);
      } catch (err) {
        console.error('Error fetching initial status', err);
      }
    };
    loadInitialStatus();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [id]);

  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);

  const handleAddSample = () => {
    const initialMetrics: Record<string, string> = {};
    if (declaredMetrics) {
      Object.keys(declaredMetrics).forEach((k) => {
        initialMetrics[k] = '';
      });
    }
    setSamples((prev) => [
      ...prev,
      {
        sample_id: `sample_${prev.length + 1}`,
        input_text: '',
        expected_output: '',
        output_text: '',
        latency_ms: '',
        status: 'completed',
        metrics: initialMetrics
      }
    ]);
  };

  const handleRemoveSample = (idx: number) => {
    setSamples((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSampleChange = (idx: number, field: keyof SampleInputRow, value: any) => {
    setSamples((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  };

  const handleSampleMetricChange = (idx: number, mkey: string, value: string) => {
    setSamples((prev) =>
      prev.map((s, i) =>
        i === idx
          ? {
              ...s,
              metrics: { ...s.metrics, [mkey]: value }
            }
          : s
      )
    );
  };

  const handleRecordEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attestationAccepted) {
      alert('You must accept the attestation sign-off.');
      return;
    }
    
    setIsRecording(true);
    setRecordError(null);

    try {
      if (!declaredMetrics) {
        throw new Error('No metric definitions loaded.');
      }

      // Build metrics_summary
      const metricsSummary: Record<string, number> = {};
      for (const mkey of Object.keys(declaredMetrics)) {
        const valStr = metricsInputs[mkey];
        if (valStr === undefined || valStr === '') {
          throw new Error(`Metric '${mkey}' is required.`);
        }
        const val = parseFloat(valStr);
        if (isNaN(val)) {
          throw new Error(`Metric '${mkey}' must be a valid number.`);
        }
        metricsSummary[mkey] = val;
      }

      // Build evidence_metadata
      const evidenceMetadata: any = {
        public_score: publicScore ? parseFloat(publicScore) : null,
        private_score: privateScore ? parseFloat(privateScore) : null,
        external_position_reference: externalPositionReference ? parseInt(externalPositionReference) : null,
        evidence_package_id: evidencePackageId || null,
        evidence_returned_at: evidenceReturnedAt || null,
        notes: notes || null,
        attestation: attestationText,
        file_references: fileRefs ? fileRefs.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        screenshot_references: screenshotRefs ? screenshotRefs.split(',').map((s: string) => s.trim()).filter(Boolean) : []
      };

      // Build samples
      const samplesPayload = samples.map((s, idx) => {
        if (!s.sample_id) {
          throw new Error(`Sample ID is required for row #${idx + 1}.`);
        }
        
        const sampleMetrics: Record<string, number> = {};
        for (const mkey of Object.keys(declaredMetrics)) {
          const mValStr = s.metrics[mkey];
          if (mValStr !== undefined && mValStr !== '') {
            const mVal = parseFloat(mValStr);
            if (isNaN(mVal)) {
              throw new Error(`Sample '${s.sample_id}' metric '${mkey}' must be a number.`);
            }
            sampleMetrics[mkey] = mVal;
          }
        }

        return {
          sample_id: s.sample_id,
          input_text: s.input_text || null,
          expected_output: s.expected_output || null,
          output_text: s.output_text || null,
          latency_ms: s.latency_ms ? parseInt(s.latency_ms) : null,
          status: s.status || 'completed',
          metrics: sampleMetrics
        };
      });

      const payload = {
        metrics_summary: metricsSummary,
        evidence_metadata: evidenceMetadata,
        samples: samplesPayload.length > 0 ? samplesPayload : undefined
      };

      await recordRunEvidence(id as string, payload);
      
      // Success! Refresh details
      setStatus('completed');
      setProgress(100);
      setMessage('Evidence saved successfully. Session evidence recorded.');
      loadFinalResults();
      loadAuditTrail();
      
    } catch (err: any) {
      setRecordError(err.message || 'Failed to record evidence.');
    } finally {
      setIsRecording(false);
    }
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  const getMetricDirectionLabel = (direction: string, targetVal?: number) => {
    switch (direction) {
      case 'higher_is_better':
        return 'Higher is better';
      case 'lower_is_better':
        return 'Lower is better';
      case 'target_value':
        return `Target: ${targetVal !== undefined ? targetVal : 'N/A'}`;
      case 'pass_fail':
        return 'Pass/Fail contract';
      default:
        return 'Direction unknown / Inconclusive';
    }
  };

  const formatContextValue = (value: any): string => {
    if (value === null || value === undefined || value === '') return 'Not declared';
    if (Array.isArray(value)) {
      return value.length > 0 ? value.map((item) => formatContextValue(item)).join(', ') : 'Not declared';
    }
    if (typeof value === 'object') {
      const entries = Object.entries(value);
      return entries.length > 0
        ? entries.map(([key, item]) => `${key.replace(/_/g, ' ')}: ${formatContextValue(item)}`).join('; ')
        : 'Not declared';
    }
    return String(value).replace(/_/g, ' ');
  };

  const requirementState = (required: boolean) => required ? 'Required' : 'Optional';
  const getStatusColor = (s: string) => {
    switch (s) {
      case 'completed':
        return '#34c759';
      case 'PENDING_EVIDENCE':
      case 'Waiting for Evidence':
        return '#ff9500';
      case 'failed':
      case 'normalization_failed':
        return '#ff3b30';
      default:
        return '#45f3ff';
    }
  };

  const isExpired = resultsData?.raw_result?.storage_status === 'expired';
  const arenaContext = runspecData?.snapshots?.arena_context;
  const evidenceRequirements = arenaContext?.evidence_requirements_summary || [];
  const expectedResultFields = arenaContext?.expected_result_fields_summary || [];

  return (
    <Layout activeTab="runs">
      {/* Session Review State Page Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ color: '#fff', fontSize: '28px', fontWeight: 700, margin: 0 }}>Session Review State</h1>
        <p style={{ color: '#888', fontSize: '14px', margin: '4px 0 0 0' }}>
          Observe session state, evidence, results, and governance context. Execution remains external.
        </p>
      </div>

      {/* External-First Boundary Banner */}
      <div style={{
        background: 'rgba(31, 40, 51, 0.45)',
        border: '1px solid rgba(69, 243, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px 20px',
        marginBottom: '24px',
        fontSize: '13px',
        color: '#aaa',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <span style={{ color: '#45f3ff', fontSize: '13px', fontWeight: 700 }}>[INFO]</span>
        <span>
          External execution remains outside LabLex. LabLex records, displays, normalizes, compares, reports, and governs this session.
        </span>
      </div>

      {/* Expired Evidence Retention Warning Banner */}
      {isExpired && (
        <div style={{
          background: 'rgba(255, 59, 48, 0.1)',
          border: '1px solid rgba(255, 59, 48, 0.25)',
          color: '#ff3b30',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '24px',
          fontSize: '13px',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <span>[WARN]</span> Evidence payload has expired under retention policies. Granular evidence details are unavailable.
        </div>
      )}

      {/* Top Grid: State, Participants, and Trust Panels */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
        marginBottom: '24px'
      }}>
        {/* Panel 1: Arena / Session State Panel */}
        <div style={{
          background: 'rgba(31, 40, 51, 0.45)',
          border: '1px solid rgba(69, 243, 255, 0.15)',
          borderRadius: '12px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
        }}>
          <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: '0 0 10px 0', borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
            Arena / Session State
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Session Status</div>
              <span style={{ fontSize: '14px', fontWeight: 700, color: getStatusColor(status) }}>
                {getStatusDisplayLabel(status)}
              </span>
            </div>
              <div>
                <div style={{ fontSize: '11px', color: '#888' }}>Arena Context</div>
                <strong style={{ color: '#fff', fontSize: '14px' }}>
                  {arenaContext?.name || runspecData?.snapshots?.benchmark?.name || runspecData?.components?.benchmark || 'Loading...'}
                </strong>
              </div>
              {arenaContext && (
                <div>
                  <div style={{ fontSize: '11px', color: '#888' }}>Arena Type</div>
                  <span style={{ fontSize: '13px', color: '#aaa' }}>{arenaContext.arena_type?.replace(/_/g, ' ')}</span>
                </div>
              )}
              {arenaContext && (
                <div>
                  <div style={{ fontSize: '11px', color: '#888' }}>Source Reference</div>
                  <span style={{ fontSize: '13px', color: '#aaa' }}>{arenaContext.source_name || arenaContext.source_reference || 'Not declared'}</span>
                </div>
              )}
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Session Reference</div>
              <code style={{ fontSize: '12px', color: '#45f3ff', background: 'rgba(69,243,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>
                {id}
              </code>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Plan Reference</div>
              <code style={{ fontSize: '12px', color: '#fff', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>
                {runspecId || 'Loading...'}
              </code>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Evidence Mode</div>
              <span style={{ fontSize: '13px', color: '#aaa' }}>Manual evidence record</span>
            </div>
          </div>
          <div style={{ marginTop: 'auto', fontSize: '11px', color: '#777', fontStyle: 'italic', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
            External execution remains outside LabLex. LabLex records, displays, normalizes, compares, reports, and governs this session.
          </div>
        </div>

        {/* Panel 2: Participants Panel */}
        <div style={{
          background: 'rgba(31, 40, 51, 0.45)',
          border: '1px solid rgba(69, 243, 255, 0.15)',
          borderRadius: '12px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
        }}>
          <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: '0 0 10px 0', borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
            Participants
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Participant / Model</div>
              <strong style={{ color: '#fff', fontSize: '14px' }}>
                {runspecData?.snapshots?.model?.name || runspecData?.components?.model || 'Loading...'}
              </strong>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Evidence Source Reference</div>
              <span style={{ fontSize: '13px', color: '#aaa' }}>
                {runspecData?.snapshots?.external_source || runspecData?.components?.external_source || 'Manual/External API'}
              </span>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Target Source</div>
              <span style={{ fontSize: '13px', color: '#aaa' }}>
                {runspecData?.snapshots?.target_source || runspecData?.components?.target_source || 'External Environment'}
              </span>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Selected Session Settings</div>
              <span style={{ fontSize: '13px', color: '#aaa' }}>Default / Configured via Plan</span>
            </div>
          </div>
        </div>

        {/* Panel 6: Trust / Readiness Panel */}
        <div style={{
          background: 'rgba(31, 40, 51, 0.45)',
          border: '1px solid rgba(69, 243, 255, 0.15)',
          borderRadius: '12px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
        }}>
          <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: '0 0 10px 0', borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
            Trust / Readiness
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Trust Status</div>
              <span style={{
                fontSize: '13px',
                fontWeight: 600,
                color: status === 'completed' ? '#34c759' : '#ff9500'
              }}>
                {status === 'completed' ? 'Evidence Recorded' : status === 'PENDING_EVIDENCE' ? 'Awaiting Evidence' : 'Review State Pending'}
              </span>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Evidence Completeness</div>
              <span style={{ fontSize: '13px', color: '#aaa' }}>
                {status === 'completed'
                  ? 'Complete (Evidence supplied)'
                  : status === 'PENDING_EVIDENCE'
                  ? 'Pending (0/1 signatures, missing metrics evidence)'
                  : 'Pending session completion'}
              </span>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Readiness</div>
              <span style={{ fontSize: '13px', color: '#aaa' }}>
                {status === 'completed'
                  ? 'Evidence recorded for normalization'
                  : status === 'PENDING_EVIDENCE'
                  ? 'Awaiting manual evidence'
                  : 'Preparing evaluation setup'}
              </span>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#888' }}>Limitations</div>
              <span style={{ fontSize: '12px', color: '#888', fontStyle: 'italic', display: 'block', lineHeight: '1.4' }}>
                Self-declared external outcome references. LabLex records supplied evidence without certifying external outcomes.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Arena Context Evidence and Metrics Panels */}
      <div style={{
        background: 'rgba(31, 40, 51, 0.45)',
        border: '1px solid rgba(69, 243, 255, 0.15)',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
      }}>
        <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: '0 0 16px 0', borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
          Arena Evidence And Metrics
        </h4>
        {!arenaContext ? (
          <div style={{ color: '#888', fontSize: '13px', fontStyle: 'italic', padding: '8px 0' }}>
            No Arena context attached to this session.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            <div style={{ background: 'rgba(0, 0, 0, 0.22)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '18px' }}>
              <h5 style={{ color: '#fff', fontSize: '14px', margin: '0 0 8px 0' }}>Session Evidence Requirements</h5>
              <p style={{ color: '#aaa', fontSize: '12px', lineHeight: '1.5', margin: '0 0 6px 0' }}>
                Evidence is expected from external/manual sources and will be added later.
              </p>
              <p style={{ color: '#aaa', fontSize: '12px', lineHeight: '1.5', margin: '0 0 16px 0' }}>
                External execution remains outside LabLex.
              </p>
              {evidenceRequirements.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {evidenceRequirements.map((requirement: any, index: number) => (
                    <div key={`${requirement.evidence_label}-${index}`} style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
                        <strong style={{ color: '#fff', fontSize: '13px' }}>{requirement.evidence_label}</strong>
                        <span style={{ color: requirement.required ? '#ff9500' : '#45f3ff', fontSize: '11px', fontWeight: 700 }}>
                          {requirementState(Boolean(requirement.required))}
                        </span>
                      </div>
                      <div style={{ color: '#888', fontSize: '12px', marginTop: '4px' }}>Type: {formatContextValue(requirement.evidence_type)}</div>
                      {requirement.description && <div style={{ color: '#aaa', fontSize: '12px', marginTop: '6px', lineHeight: '1.5' }}>{requirement.description}</div>}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px', marginTop: '10px', fontSize: '12px' }}>
                        <div><span style={{ color: '#777' }}>Accepted Format Hints:</span> <span style={{ color: '#bbb' }}>{formatContextValue(requirement.accepted_formats)}</span></div>
                        <div><span style={{ color: '#777' }}>Manual Evidence Mode:</span> <span style={{ color: '#bbb' }}>{requirement.manual_evidence_mode ? 'Yes' : 'No'}</span></div>
                        <div><span style={{ color: '#777' }}>Source Reference Expected:</span> <span style={{ color: '#bbb' }}>{requirement.source_reference_required ? 'Yes' : 'No'}</span></div>
                      </div>
                      {requirement.example_source_note && <div style={{ color: '#888', fontSize: '12px', marginTop: '8px' }}>Format Note: {requirement.example_source_note}</div>}
                      {requirement.governance_note && <div style={{ color: '#888', fontSize: '12px', marginTop: '8px' }}>Governance Note: {requirement.governance_note}</div>}
                      {requirement.sensitivity_label && <div style={{ color: '#888', fontSize: '12px', marginTop: '8px' }}>Sensitivity: {requirement.sensitivity_label}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: '#888', fontSize: '13px', fontStyle: 'italic' }}>No evidence requirements are declared in this Arena context.</div>
              )}
            </div>

            <div style={{ background: 'rgba(0, 0, 0, 0.22)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '18px' }}>
              <h5 style={{ color: '#fff', fontSize: '14px', margin: '0 0 8px 0' }}>Expected Metrics / Result Fields</h5>
              <p style={{ color: '#aaa', fontSize: '12px', lineHeight: '1.5', margin: '0 0 6px 0' }}>
                Expected metrics tell LabLex what result values to track.
              </p>
              <p style={{ color: '#aaa', fontSize: '12px', lineHeight: '1.5', margin: '0 0 16px 0' }}>
                Metric direction helps LabLex display deltas. It does not declare an outcome authority.
              </p>
              {expectedResultFields.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {expectedResultFields.map((field: any, index: number) => (
                    <div key={`${field.field_label}-${index}`} style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
                        <strong style={{ color: '#fff', fontSize: '13px' }}>{field.field_label}</strong>
                        <span style={{ color: field.required ? '#ff9500' : '#45f3ff', fontSize: '11px', fontWeight: 700 }}>
                          {requirementState(Boolean(field.required))}
                        </span>
                      </div>
                      {field.description && <div style={{ color: '#aaa', fontSize: '12px', marginTop: '6px', lineHeight: '1.5' }}>{field.description}</div>}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', marginTop: '10px', fontSize: '12px' }}>
                        <div><span style={{ color: '#777' }}>Value Type:</span> <span style={{ color: '#bbb' }}>{formatContextValue(field.value_type)}</span></div>
                        <div><span style={{ color: '#777' }}>Metric Direction:</span> <span style={{ color: '#bbb' }}>{formatContextValue(field.metric_direction)}</span></div>
                        <div><span style={{ color: '#777' }}>Units:</span> <span style={{ color: '#bbb' }}>{formatContextValue(field.units)}</span></div>
                        <div><span style={{ color: '#777' }}>Comparability Group:</span> <span style={{ color: '#bbb' }}>{formatContextValue(field.comparability_group)}</span></div>
                      </div>
                      {field.source_evidence_label && <div style={{ color: '#888', fontSize: '12px', marginTop: '8px' }}>Evidence Link: {field.source_evidence_label}</div>}
                      {field.limitations_note && <div style={{ color: '#888', fontSize: '12px', marginTop: '8px' }}>Limitations: {field.limitations_note}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: '#888', fontSize: '13px', fontStyle: 'italic' }}>No expected result fields are declared in this Arena context.</div>
              )}
            </div>
          </div>
        )}
      </div>
      {/* Middle Grid: Session Activity and Governance Timeline */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
        marginBottom: '24px'
      }}>
        {/* Panel 3: Session Activity Panel */}
        <div style={{
          background: 'rgba(31, 40, 51, 0.45)',
          border: '1px solid rgba(69, 243, 255, 0.15)',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: '0 0 16px 0', borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
            Session Activity
          </h4>
          
          {status !== 'completed' && status !== 'PENDING_EVIDENCE' && status !== 'failed' && status !== 'normalization_failed' ? (
            <div style={{ marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '14px' }}>
                <span style={{ color: '#fff', fontWeight: 500 }}>{message}</span>
                <span style={{ color: '#45f3ff', fontWeight: 600 }}>{progress}%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${progress}%`,
                    height: '100%',
                    background: '#45f3ff',
                    transition: 'width 0.4s ease',
                    borderRadius: '3px'
                  }}
                />
              </div>
            </div>
          ) : null}

          {eventLogs.length > 0 ? (
            <div style={{
              flex: 1,
              maxHeight: '180px',
              overflowY: 'auto',
              background: 'rgba(0,0,0,0.2)',
              padding: '12px',
              borderRadius: '6px',
              fontFamily: 'monospace',
              fontSize: '11px',
              color: '#aaa',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
              {eventLogs.map((log, idx) => (
                <div key={idx}>{log}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#888', fontSize: '13px', fontStyle: 'italic', padding: '10px 0' }}>
              No session activity has been received yet. LabLex will display available evidence and status here.
            </div>
          )}
        </div>

        {/* Panel 7: Governance Activity Panel */}
        <div style={{
          background: 'rgba(31, 40, 51, 0.45)',
          border: '1px solid rgba(69, 243, 255, 0.15)',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: 0, borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
              Governance Activity
            </h4>
            <Link href="/audit" style={{ fontSize: '12px', color: '#45f3ff', textDecoration: 'none' }}>Governance Log &rarr;</Link>
          </div>

          {loadingAudit ? (
            <div style={{ color: '#888', fontSize: '12px' }}>Loading governance history...</div>
          ) : auditLogs.length === 0 ? (
            <div style={{ color: '#888', fontSize: '12px', fontStyle: 'italic', flex: 1 }}>
              No timeline events recorded. Governance activity is recorded separately and linked to this session when available.
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{
                maxHeight: '180px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                position: 'relative',
                paddingLeft: '20px',
                borderLeft: '2px solid rgba(69, 243, 255, 0.1)'
              }}>
                {auditLogs.map((log) => (
                  <div key={log.id} style={{ position: 'relative', fontSize: '13px' }}>
                    <div style={{
                      position: 'absolute',
                      left: '-26px',
                      top: '4px',
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: '#45f3ff',
                      boxShadow: '0 0 8px #45f3ff'
                    }} />
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                      <strong style={{ color: '#fff', textTransform: 'capitalize' }}>
                        {log.action.replace(/_/g, ' ')}
                      </strong>
                      <span style={{ fontSize: '11px', color: '#555' }}>
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    
                    <div style={{ fontSize: '11px', color: '#888', marginTop: '3px' }}>
                      Authorized Source: <code style={{ color: '#bbb' }}>{log.actor_id ? 'Authorized Actor' : 'System'}</code>
                    </div>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '11px', color: '#666', fontStyle: 'italic', margin: '6px 0 0 0' }}>
                Governance activity is recorded separately and linked to this session when available.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Panel 5: Metrics / Results Panel (Pending/Draft states) */}
      {status !== 'completed' && (
        <div style={{
          background: 'rgba(31, 40, 51, 0.45)',
          border: '1px solid rgba(69, 243, 255, 0.15)',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
        }}>
          <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: '0 0 16px 0', borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
            Results & Metrics
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '12px', color: '#888' }}>Result Status: </span>
              <strong style={{ color: status === 'PENDING_EVIDENCE' ? '#ff9500' : '#45f3ff' }}>
                {getStatusDisplayLabel(status)}
              </strong>
            </div>
            {status === 'PENDING_EVIDENCE' ? (
              <div style={{
                background: 'rgba(255, 149, 0, 0.05)',
                border: '1px solid rgba(255, 149, 0, 0.2)',
                borderRadius: '6px',
                padding: '12px',
                fontSize: '13px',
                color: '#ff9500'
              }}>
                <strong>Missing Evidence:</strong> Metrics must be recorded via the Evidence Feed below.
              </div>
            ) : (
              <div style={{ color: '#888', fontSize: '13px', fontStyle: 'italic' }}>
                Awaiting session completion and evidence record.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Panel 4: Evidence Feed Panel (Pending state: Interactive evidence form) */}
      {status === 'PENDING_EVIDENCE' && (
        <div style={{
          background: 'rgba(31, 40, 51, 0.45)',
          border: '1px solid rgba(69, 243, 255, 0.15)',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
        }}>
          <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: '0 0 20px 0', borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
            Evidence Feed: Add Evidence
          </h4>

          {metricsLoadError ? (
            <div style={{ color: '#ff3b30', background: 'rgba(255,59,48,0.1)', padding: '15px', borderRadius: '8px', border: '1px solid rgba(255,59,48,0.2)' }}>
              Warning: {metricsLoadError}
            </div>
          ) : !declaredMetrics ? (
            <div style={{ color: '#888' }}>Loading challenge metric parameters...</div>
          ) : (
            <form onSubmit={handleRecordEvidence}>
              
              {/* SECTION 1: Challenge Metrics */}
              <h5 style={{ color: '#45f3ff', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '15px', marginTop: 0 }}>
                1. Numeric Challenge Metrics
              </h5>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                {Object.entries(declaredMetrics).map(([mkey, mcfg]: any) => (
                  <div key={mkey} className="form-group">
                    <label className="form-label">{mkey} ({mcfg.direction.replace(/_/g, ' ')})</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={metricsInputs[mkey] || ''}
                      onChange={(e) => setMetricsInputs((prev) => ({ ...prev, [mkey]: e.target.value }))}
                      className="form-input"
                      placeholder={`Enter ${mkey} value`}
                    />
                  </div>
                ))}
              </div>

              {/* SECTION 2: Evidence Metadata */}
              <h5 style={{ color: '#45f3ff', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '15px' }}>
                2. Evidence Metadata
              </h5>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <div className="form-group">
                  <label className="form-label">Public Metric Value (Optional)</label>
                  <input
                    type="number"
                    step="any"
                    value={publicScore}
                    onChange={(e) => setPublicScore(e.target.value)}
                    className="form-input"
                    placeholder="e.g. 0.85"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Private Metric Value (Optional)</label>
                  <input
                    type="number"
                    step="any"
                    value={privateScore}
                    onChange={(e) => setPrivateScore(e.target.value)}
                    className="form-input"
                    placeholder="e.g. 0.87"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">External Position Reference (Optional)</label>
                  <input
                    type="number"
                    value={externalPositionReference}
                    onChange={(e) => setExternalPositionReference(e.target.value)}
                    className="form-input"
                    placeholder="e.g. 12"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Evidence Package ID (Optional)</label>
                  <input
                    type="text"
                    value={evidencePackageId}
                    onChange={(e) => setEvidencePackageId(e.target.value)}
                    className="form-input"
                    placeholder="e.g. sub_10492"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Evidence Returned At (Optional)</label>
                  <input
                    type="text"
                    value={evidenceReturnedAt}
                    onChange={(e) => setEvidenceReturnedAt(e.target.value)}
                    className="form-input"
                    placeholder="e.g. 2026-06-25 14:00"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                <div className="form-group">
                  <label className="form-label">Source Reference (Files) (Optional, comma-separated)</label>
                  <input
                    type="text"
                    value={fileRefs}
                    onChange={(e) => setFileRefs(e.target.value)}
                    className="form-input"
                    placeholder="e.g. Local evidence file"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Source Reference (Screenshots) (Optional, comma-separated)</label>
                  <input
                    type="text"
                    value={screenshotRefs}
                    onChange={(e) => setScreenshotRefs(e.target.value)}
                    className="form-input"
                    placeholder="e.g. Local screenshot evidence"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '30px' }}>
                <label className="form-label">Additional notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', height: '80px', resize: 'vertical' }}
                  placeholder="Enter details about the evidence environment, hyperparameters..."
                />
              </div>

              {/* SECTION 3: Optional Expandable Per-Sample Evidence */}
              <details style={{ marginBottom: '30px', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', padding: '15px', background: 'rgba(0,0,0,0.1)' }}>
                <summary style={{ color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', outline: 'none', userSelect: 'none' }}>
                  Per-Sample Evidence (Optional Advanced Section)
                </summary>
                <div style={{ marginTop: '20px' }}>
                  <p style={{ color: '#888', fontSize: '12px', marginBottom: '15px' }}>
                    Optionally add detailed test-case evidence to view sample details and compare logs.
                  </p>

                  <div style={{ overflowX: 'auto', marginBottom: '15px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                          <th style={{ textAlign: 'left', padding: '8px' }}>Sample ID</th>
                          <th style={{ textAlign: 'left', padding: '8px' }}>Input</th>
                          <th style={{ textAlign: 'left', padding: '8px' }}>Output</th>
                          <th style={{ textAlign: 'left', padding: '8px' }}>Latency (ms)</th>
                          <th style={{ textAlign: 'left', padding: '8px' }}>Status</th>
                          {Object.keys(declaredMetrics).map((k) => (
                            <th key={k} style={{ textAlign: 'left', padding: '8px' }}>{k}</th>
                          ))}
                          <th style={{ textAlign: 'left', padding: '8px' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {samples.map((s, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <td style={{ padding: '8px' }}>
                              <input
                                type="text"
                                required
                                value={s.sample_id}
                                onChange={(e) => handleSampleChange(idx, 'sample_id', e.target.value)}
                                className="form-input"
                                style={{ padding: '6px', fontSize: '11px', width: '100px' }}
                              />
                            </td>
                            <td style={{ padding: '8px' }}>
                              <input
                                type="text"
                                value={s.input_text}
                                onChange={(e) => handleSampleChange(idx, 'input_text', e.target.value)}
                                className="form-input"
                                style={{ padding: '6px', fontSize: '11px', width: '100px' }}
                              />
                            </td>
                            <td style={{ padding: '8px' }}>
                              <input
                                type="text"
                                value={s.output_text}
                                onChange={(e) => handleSampleChange(idx, 'output_text', e.target.value)}
                                className="form-input"
                                style={{ padding: '6px', fontSize: '11px', width: '100px' }}
                              />
                            </td>
                            <td style={{ padding: '8px' }}>
                              <input
                                type="number"
                                value={s.latency_ms}
                                onChange={(e) => handleSampleChange(idx, 'latency_ms', e.target.value)}
                                className="form-input"
                                style={{ padding: '6px', fontSize: '11px', width: '70px' }}
                              />
                            </td>
                            <td style={{ padding: '8px' }}>
                              <select
                                value={s.status}
                                onChange={(e) => handleSampleChange(idx, 'status', e.target.value)}
                                className="form-input"
                                style={{ padding: '6px', fontSize: '11px', width: '100px', height: '30px' }}
                              >
                                <option value="completed">Evidence Recorded</option>
                                <option value="failed">Needs Review</option>
                              </select>
                            </td>
                            {Object.keys(declaredMetrics).map((k) => (
                              <td key={k} style={{ padding: '8px' }}>
                                <input
                                  type="number"
                                  step="any"
                                  value={s.metrics[k] || ''}
                                  onChange={(e) => handleSampleMetricChange(idx, k, e.target.value)}
                                  className="form-input"
                                  style={{ padding: '6px', fontSize: '11px', width: '70px' }}
                                />
                              </td>
                            ))}
                            <td style={{ padding: '8px' }}>
                              <button
                                type="button"
                                onClick={() => handleRemoveSample(idx)}
                                style={{ background: 'transparent', border: '1px solid var(--danger-color)', color: 'var(--danger-color)', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', fontSize: '10px' }}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddSample}
                    className="btn-primary"
                    style={{ maxWidth: '140px', fontSize: '11px', padding: '8px 12px' }}
                  >
                    + Add Sample Row
                  </button>
                </div>
              </details>

              {/* SECTION 4: Evidence Statement */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', padding: '20px', marginBottom: '30px' }}>
                <label style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    required
                    checked={attestationAccepted}
                    onChange={(e) => setAttestationAccepted(e.target.checked)}
                    style={{ marginTop: '3px' }}
                  />
                  <span style={{ fontSize: '13px', color: '#c5c6c7', lineHeight: '1.5' }}>
                    {attestationText}
                  </span>
                </label>
              </div>

              {recordError && <div className="error-message" style={{ marginBottom: '20px' }}>{recordError}</div>}

              <button
                type="submit"
                disabled={isRecording}
                className="btn-primary"
                style={{ maxWidth: '240px', marginTop: 0 }}
              >
                {isRecording ? 'Saving Evidence...' : 'Save Evidence & Complete Session'}
              </button>

            </form>
          )}
        </div>
      )}

      {/* Completed State views */}
      {status === 'completed' && resultsData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Panel 5: Metrics / Results Panel */}
          <div style={{
            background: 'rgba(31, 40, 51, 0.45)',
            border: '1px solid rgba(69, 243, 255, 0.15)',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: 0, borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
                Results & Metrics
              </h4>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#888' }}>Result Status:</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#34c759' }}>Evidence Recorded</span>
                <a
                  href={`/reports/run/${id}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    background: 'linear-gradient(90deg, #1f2833, #45f3ff)',
                    color: '#0b0c10',
                    textDecoration: 'none',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontWeight: 600,
                    fontSize: '12px',
                    cursor: 'pointer',
                    marginLeft: '10px'
                  }}
                >
                  View Report
                </a>
              </div>
            </div>
            
            {resultsData?.normalized_result?.metrics_summary ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {Object.entries(resultsData.normalized_result.metrics_summary).map(([k, v]: any) => {
                  const metricDef = declaredMetrics?.[k];
                  const directionLabel = metricDef ? getMetricDirectionLabel(metricDef.direction, metricDef.target_value) : 'Direction unknown / Inconclusive';
                  
                  return (
                    <div key={k} style={{
                      background: 'rgba(0, 0, 0, 0.25)',
                      border: '1px solid rgba(69, 243, 255, 0.1)',
                      borderRadius: '8px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px'
                    }}>
                      <div style={{ fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {k.replace(/_/g, ' ')}
                      </div>
                      <div style={{ fontSize: '28px', fontWeight: 700, color: '#fff' }}>
                        {v}
                      </div>
                      <div style={{ fontSize: '11px', color: '#45f3ff' }}>
                        {directionLabel}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ color: '#888', fontStyle: 'italic' }}>No recorded metrics available.</div>
            )}
          </div>

          {/* Panel 4: Evidence Feed Panel (Evidence Received) */}
          <div style={{
            background: 'rgba(31, 40, 51, 0.45)',
            border: '1px solid rgba(69, 243, 255, 0.15)',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
          }}>
            <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: '0 0 16px 0', borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
              Evidence Received
            </h4>

            {isExpired ? (
              <div style={{ color: '#888', fontSize: '13px', fontStyle: 'italic', padding: '10px 0' }}>
                Evidence metadata unavailable (expired).
              </div>
            ) : resultsData.evidence_metadata ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#888' }}>Evidence Package ID</div>
                    <div style={{ fontSize: '13px', color: '#fff', fontWeight: 600 }}>{resultsData.evidence_metadata.evidence_package_id || 'N/A'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: '#888' }}>External Position Reference</div>
                    <div style={{ fontSize: '13px', color: '#fff', fontWeight: 600 }}>{resultsData.evidence_metadata.external_position_reference || 'N/A'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: '#888' }}>Public Metric Value</div>
                    <div style={{ fontSize: '13px', color: '#fff', fontWeight: 600 }}>{resultsData.evidence_metadata.public_score !== null ? resultsData.evidence_metadata.public_score : 'N/A'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: '#888' }}>Private Metric Value</div>
                    <div style={{ fontSize: '13px', color: '#fff', fontWeight: 600 }}>{resultsData.evidence_metadata.private_score !== null ? resultsData.evidence_metadata.private_score : 'N/A'}</div>
                  </div>
                </div>

                {resultsData.evidence_metadata.evidence_returned_at && (
                  <div>
                    <div style={{ fontSize: '11px', color: '#888' }}>Evidence Returned At</div>
                    <div style={{ fontSize: '13px', color: '#fff' }}>{resultsData.evidence_metadata.evidence_returned_at}</div>
                  </div>
                )}

                {resultsData.evidence_metadata.notes && (
                  <div>
                    <div style={{ fontSize: '11px', color: '#888' }}>Evidence Notes</div>
                    <div style={{ fontSize: '13px', color: '#aaa', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', marginTop: '4px', whiteSpace: 'pre-wrap' }}>
                      {resultsData.evidence_metadata.notes}
                    </div>
                  </div>
                )}

                {(resultsData.evidence_metadata.file_references && resultsData.evidence_metadata.file_references.length > 0) ||
                 (resultsData.evidence_metadata.screenshot_references && resultsData.evidence_metadata.screenshot_references.length > 0) ? (
                  <div>
                    <div style={{ fontSize: '11px', color: '#888', marginBottom: '6px' }}>Source Reference</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {resultsData.evidence_metadata.file_references && resultsData.evidence_metadata.file_references.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '11px', color: '#888' }}>Files:</span>
                          {resultsData.evidence_metadata.file_references.map((f: string, i: number) => (
                            <span key={i} style={{ fontSize: '11px', color: '#45f3ff', background: 'rgba(69,243,255,0.05)', padding: '2px 8px', borderRadius: '4px' }}>{f}</span>
                          ))}
                        </div>
                      )}
                      {resultsData.evidence_metadata.screenshot_references && resultsData.evidence_metadata.screenshot_references.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '11px', color: '#888' }}>Screenshots:</span>
                          {resultsData.evidence_metadata.screenshot_references.map((s: string, i: number) => (
                            <span key={i} style={{ fontSize: '11px', color: '#45f3ff', background: 'rgba(69,243,255,0.05)', padding: '2px 8px', borderRadius: '4px' }}>{s}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}

                <div style={{
                  marginTop: '10px',
                  padding: '12px',
                  background: 'rgba(52,199,89,0.05)',
                  border: '1px solid rgba(52,199,89,0.2)',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#34c759',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span>[OK]</span> Evidence Statement: {'"' + (resultsData.evidence_metadata.attestation || attestationText) + '"'}
                </div>
              </div>
            ) : (
              <div style={{ color: '#888', fontSize: '13px', fontStyle: 'italic', padding: '10px 0' }}>
                Evidence metadata unavailable.
              </div>
            )}
          </div>

          {/* Granular Test Case Results */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.8px', margin: '10px 0 16px 0', borderLeft: '3px solid #45f3ff', paddingLeft: '8px' }}>
              Granular Test Case Results
            </h4>
            
            {resultsData?.normalized_result?.samples && resultsData.normalized_result.samples.length > 0 ? (
              <div style={{ overflowX: 'auto', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', background: 'rgba(31, 40, 51, 0.25)' }}>
                  <thead>
                    <tr style={{ background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Sample ID</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Input</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Output / Error</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Latency</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Metrics</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultsData.normalized_result.samples.map((sample: SampleItem) => (
                      <tr key={sample.sample_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '12px', fontSize: '13px', color: '#fff' }}><strong>{sample.sample_id}</strong></td>
                        <td style={{ padding: '12px', fontSize: '13px', color: '#888', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={sample.input_text}>{sample.input_text || 'N/A'}</td>
                        <td style={{ padding: '12px', fontSize: '13px', color: sample.status === 'completed' ? '#aaa' : '#ff7b72', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={sample.output_text || sample.error_message || ''}>
                          {sample.status === 'completed' ? (sample.output_text || 'N/A') : sample.error_message}
                        </td>
                        <td style={{ padding: '12px', fontSize: '13px', color: '#fff' }}>{sample.latency_ms ? `${sample.latency_ms} ms` : 'N/A'}</td>
                        <td style={{ padding: '12px', fontSize: '12px' }}>
                          {Object.entries(sample.metrics).map(([k, v]: any) => (
                            <div key={k} style={{ color: '#888' }}>{k}: <strong style={{ color: '#fff' }}>{v}</strong></div>
                          ))}
                        </td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: '10px',
                            background: sample.status === 'completed' ? 'rgba(52,199,89,0.1)' : 'rgba(255,59,48,0.1)',
                            color: sample.status === 'completed' ? '#34c759' : '#ff3b30'
                          }}>
                            {getStatusDisplayLabel(sample.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '40px',
                border: '1px dashed rgba(255,255,255,0.08)',
                borderRadius: '8px',
                background: 'rgba(31, 40, 51, 0.15)',
                color: '#888',
                fontSize: '13px'
              }}>
                No sample-level evidence was recorded for this session.
              </div>
            )}
          </div>

        </div>
      )}
    </Layout>
  );
}
