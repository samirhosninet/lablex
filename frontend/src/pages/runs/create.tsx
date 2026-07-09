import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { ArenaRecordSummary, fetchWithAuth, listArenaRecords } from '../../services/api';

interface ManifestSummary {
  id: string;
  manifest_id: string;
  kind: string;
  name: string;
  content?: any;
}

const TRANSLATED_ERRORS: Record<string, string> = {
  CONNECTOR_NOT_RESOLVABLE:
    'The selected external system cannot be prepared for this session. Review the setup or contact the system owner.',
  AMBIGUOUS_CONNECTOR_RESOLUTION:
    'More than one valid session path was found for this external system. Review the setup to resolve the conflict.',
  OUTPUT_CONTRACT_NOT_RESOLVABLE:
    'No active result contract satisfies all required challenge metrics.',
  AMBIGUOUS_OUTPUT_CONTRACT_RESOLUTION:
    'More than one active result contract satisfies the required metrics. Review the session shell to resolve the conflict.'
};

export default function CreateRunWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  
  // Available registry components
  const [tools, setTools] = useState<ManifestSummary[]>([]);
  const [benchmarks, setBenchmarks] = useState<ManifestSummary[]>([]);
  const [targets, setTargets] = useState<ManifestSummary[]>([]);
  const [models, setModels] = useState<ManifestSummary[]>([]);
  const [readyArenas, setReadyArenas] = useState<ArenaRecordSummary[]>([]);
  
  // Selected component IDs
  const [selectedTool, setSelectedTool] = useState('');
  const [selectedBenchmark, setSelectedBenchmark] = useState('');
  const [selectedTarget, setSelectedTarget] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedArenaContextId, setSelectedArenaContextId] = useState('');

  // Execution states
  const [composedRunSpecId, setComposedRunSpecId] = useState<string | null>(null);
  const [resolvedComponents, setResolvedComponents] = useState<any>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isValidated, setIsValidated] = useState(false);
  const [dryRunReport, setDryRunReport] = useState<any>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Pre-load all registered components
    const loadRegistryData = async () => {
      try {
        const [data, arenaData] = await Promise.all([
          fetchWithAuth('/api/v1/manifests?limit=100'),
          listArenaRecords({ status: 'ready', limit: 100 })
        ]);
        const items = data.items || [];
        
        setTools(items.filter((item: any) => item.kind === 'external_tool'));
        setBenchmarks(items.filter((item: any) => item.kind === 'benchmark'));
        setTargets(items.filter((item: any) => item.kind === 'target'));
        setModels(items.filter((item: any) => item.kind === 'model'));
        setReadyArenas(arenaData.items || []);

        const arenaIdFromQuery = typeof router.query.arenaId === 'string' ? router.query.arenaId : '';
        if (arenaIdFromQuery && (arenaData.items || []).some((arena: ArenaRecordSummary) => arena.id === arenaIdFromQuery)) {
          setSelectedArenaContextId(arenaIdFromQuery);
        }
      } catch (err) {
        console.error('Failed to load components.', err);
      } finally {
        setLoading(false);
      }
    };
    loadRegistryData();
  }, [router.query.arenaId]);

  const selectedBenchmarkManifest = benchmarks.find((b) => b.manifest_id === selectedBenchmark);
  const selectedArenaContext = readyArenas.find((arena) => arena.id === selectedArenaContextId);
  const isManualExternal = selectedBenchmarkManifest?.content?.execution_mode === 'manual_external';

  const handleComposeAndValidateManual = async () => {
    setLoading(true);
    setValidationErrors([]);
    setIsValidated(false);
    setResolvedComponents(null);
    
    try {
      const composePayload = {
        components: {
          benchmark: selectedBenchmark,
          model: selectedModel
        },
        ...(selectedArenaContextId ? { arena_record_id: selectedArenaContextId } : {})
      };
      
      const composeRes = await fetchWithAuth('/api/v1/runspecs/compose', {
        method: 'POST',
        body: JSON.stringify(composePayload)
      });
      
      const runspecId = composeRes.id;
      setComposedRunSpecId(runspecId);
      setResolvedComponents(composeRes.components);
      
      await fetchWithAuth(`/api/v1/runspecs/${runspecId}/validate`, {
        method: 'POST'
      });
      
      setIsValidated(true);
      
      const dryRunRes = await fetchWithAuth(`/api/v1/runspecs/${runspecId}/dry-run`, {
        method: 'POST'
      });
      setDryRunReport(dryRunRes.preflight_audit);
      setStep(5);
      
    } catch (err: any) {
      const code = err.code;
      const translatedMsg = code && TRANSLATED_ERRORS[code];
      const readiness = err.details?.readiness;
      if (readiness) {
        setValidationErrors([
          err.message || 'Arena context is not ready for session setup.',
          ...(readiness.blockers || []),
          ...(readiness.warnings || []),
          ...(readiness.info || [])
        ]);
      } else if (translatedMsg) {
        setValidationErrors([translatedMsg]);
      } else if (err.message && err.message.includes('compatibility')) {
        setValidationErrors(err.details?.errors || [err.message]);
      } else {
        setValidationErrors([err.message || 'Validation failed.']);
      }
      setStep(5);
    } finally {
      setLoading(false);
    }
  };

  const handleComposeAndValidateStandard = async () => {
    setLoading(true);
    setValidationErrors([]);
    setIsValidated(false);
    setResolvedComponents(null);
    
    try {
      const composePayload = {
        components: {
          external_tool: selectedTool,
          benchmark: selectedBenchmark,
          target: selectedTarget,
          model: selectedModel
        },
        ...(selectedArenaContextId ? { arena_record_id: selectedArenaContextId } : {})
      };
      
      const composeRes = await fetchWithAuth('/api/v1/runspecs/compose', {
        method: 'POST',
        body: JSON.stringify(composePayload)
      });
      
      const runspecId = composeRes.id;
      setComposedRunSpecId(runspecId);
      setResolvedComponents(composeRes.components);
      
      await fetchWithAuth(`/api/v1/runspecs/${runspecId}/validate`, {
        method: 'POST'
      });
      
      setIsValidated(true);
      
      const dryRunRes = await fetchWithAuth(`/api/v1/runspecs/${runspecId}/dry-run`, {
        method: 'POST'
      });
      setDryRunReport(dryRunRes.preflight_audit);
      setStep(5);
      
    } catch (err: any) {
      const code = err.code;
      const translatedMsg = code && TRANSLATED_ERRORS[code];
      const readiness = err.details?.readiness;
      if (readiness) {
        setValidationErrors([
          err.message || 'Arena context is not ready for session setup.',
          ...(readiness.blockers || []),
          ...(readiness.warnings || []),
          ...(readiness.info || [])
        ]);
      } else if (translatedMsg) {
        setValidationErrors([translatedMsg]);
      } else if (err.message && err.message.includes('compatibility')) {
        setValidationErrors(err.details?.errors || [err.message]);
      } else {
        setValidationErrors([err.message || 'Validation failed.']);
      }
      setStep(5);
    } finally {
      setLoading(false);
    }
  };

  const handleLockAndStartRun = async () => {
    if (!composedRunSpecId) return;
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      await fetchWithAuth(`/api/v1/runspecs/${composedRunSpecId}/lock`, {
        method: 'POST'
      });
      
      const runRes = await fetchWithAuth('/api/v1/runs', {
        method: 'POST',
        body: JSON.stringify({
          runspec_id: composedRunSpecId
        })
      });
      
      router.push(`/runs/${runRes.id}`);
      
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to create session shell.');
      setIsSubmitting(false);
    }
  };

  return (
    <Layout activeTab="create-run">
      {/* Page Title & Intro Block */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ color: '#fff', fontSize: '24px', fontWeight: 600, margin: '0 0 8px 0' }}>Create Session Shell</h1>
        <p style={{ color: '#888', fontSize: '13px', margin: 0, lineHeight: '1.6' }}>
          Prepare a session for external evaluation evidence, results, reports, and governance. Execution remains external. LabLex prepares the session record, evidence expectations, results, reports, and governance.
        </p>
      </div>

      {/* Step Progress Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', background: 'rgba(31,40,51,0.2)', padding: '15px', borderRadius: '10px' }}>
        {[1, 2, 3, 4, 5].map((s) => {
          if (isManualExternal && (s === 3 || s === 4)) {
            return null;
          }
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  background: step === s ? '#45f3ff' : step > s ? '#34c759' : 'rgba(255,255,255,0.05)',
                  color: step >= s ? '#0b0c10' : '#888',
                  fontWeight: 600,
                  fontSize: '14px',
                  border: step === s ? '2px solid #45f3ff' : 'none'
                }}
              >
                {isManualExternal && s === 5 ? 3 : s}
              </span>
              <span style={{ fontSize: '12px', color: step === s ? '#fff' : '#888', fontWeight: step === s ? 600 : 400 }}>
                {s === 1 && 'Select Participant / Model'}
                {s === 2 && 'Select Challenge or Arena Record'}
                {s === 3 && 'Select Evidence Source Reference'}
                {s === 4 && 'Select Target Source'}
                {s === 5 && 'Review Session Shell'}
              </span>
            </div>
          );
        })}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Initializing wizard step...</div>
      ) : (
        <div className="wizard-step-container" style={{ background: 'rgba(31, 40, 51, 0.45)', border: '1px solid rgba(69, 243, 255, 0.1)', borderRadius: '12px', padding: '40px' }}>
          
          {/* STEP 1: Select Participant / Model */}
          {step === 1 && (
            <div>
              <h3 style={{ color: '#fff', fontSize: '20px', margin: '0 0 20px 0' }}>Step 1: Select Participant / Model</h3>
              <p style={{ color: '#888', fontSize: '14px', marginBottom: '30px' }}>
                Select the target participant or model profile for this evaluation session.
              </p>
              
              <div className="form-group">
                <label className="form-label">Model</label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', height: '45px', padding: '10px' }}
                >
                  <option value="">-- Choose Model --</option>
                  {models.map((m) => <option key={m.id} value={m.manifest_id}>{m.name} ({m.manifest_id})</option>)}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '40px' }}>
                <button className="btn-primary" style={{ maxWidth: '160px', marginTop: 0 }} disabled={!selectedModel} onClick={() => setStep(2)}>Continue</button>
              </div>
            </div>
          )}

          {/* STEP 2: Select Challenge or Arena Record */}
          {step === 2 && (
            <div>
              <h3 style={{ color: '#fff', fontSize: '20px', margin: '0 0 20px 0' }}>Step 2: Select Challenge or Arena Record</h3>
              <p style={{ color: '#888', fontSize: '14px', marginBottom: '30px' }}>
                Select the evaluation challenge or external arena record context.
              </p>
              
              <div className="form-group">
                <label className="form-label">Challenge</label>
                <select
                  value={selectedBenchmark}
                  onChange={(e) => setSelectedBenchmark(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', height: '45px', padding: '10px' }}
                >
                  <option value="">-- Choose Challenge --</option>
                  {benchmarks.map((b) => <option key={b.id} value={b.manifest_id}>{b.name} ({b.manifest_id})</option>)}
                </select>
              </div>

              <div className="form-group" style={{ marginTop: '24px' }}>
                <label className="form-label">Arena Context</label>
                <select
                  value={selectedArenaContextId}
                  onChange={(e) => setSelectedArenaContextId(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', height: '45px', padding: '10px' }}
                >
                  <option value="">-- Choose Ready Arena Record --</option>
                  {readyArenas.map((arena) => <option key={arena.id} value={arena.id}>{arena.name} ({arena.arena_type.replace(/_/g, ' ')})</option>)}
                </select>
                <p style={{ color: '#888', fontSize: '12px', lineHeight: '1.5', margin: '8px 0 0 0' }}>
                  This creates a LabLex session shell for tracking evidence and results. External execution remains outside LabLex.
                </p>
                {selectedArenaContext && (
                  <div style={{ marginTop: '12px', padding: '12px', border: '1px solid rgba(69, 243, 255, 0.12)', borderRadius: '8px', background: 'rgba(31, 40, 51, 0.35)', color: '#c5c6c7', fontSize: '12px', lineHeight: '1.6' }}>
                    <strong style={{ color: '#fff' }}>{selectedArenaContext.name}</strong><br />
                    Type: {selectedArenaContext.arena_type.replace(/_/g, ' ')}<br />
                    Source: {selectedArenaContext.source_name || 'Not declared'}
                  </div>
                )}
              </div>

              <div style={{ marginTop: '25px', padding: '20px', border: '1px dashed rgba(69, 243, 255, 0.25)', borderRadius: '8px', background: 'rgba(69, 243, 255, 0.03)' }}>
                <span style={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 700, color: '#45f3ff', background: 'rgba(69, 243, 255, 0.12)', padding: '2px 6px', borderRadius: '4px', display: 'inline-block', marginBottom: '8px' }}>Production Intake</span>
                <h4 style={{ margin: '0 0 5px 0', color: '#fff', fontSize: '14px', fontWeight: 600 }}>Arena Selection & Intake Flow</h4>
                <p style={{ margin: '0 0 15px 0', color: '#888', fontSize: '12px', lineHeight: '1.5' }}>Create or select a descriptive Arena Record before metadata readiness review.</p>
                <button 
                  type="button" 
                  className="btn-primary" 
                  style={{ maxWidth: '240px', marginTop: 0 }} 
                  onClick={() => router.push('/runs/arena/select')}
                >
                  Select Arena Context
                </button>
              </div>

              {isManualExternal && (
                <div style={{ color: '#66fcf1', background: 'rgba(102,252,241,0.08)', padding: '15px', borderRadius: '8px', border: '1px solid rgba(102,252,241,0.15)', marginTop: '20px', fontSize: '13px' }}>
                  <strong>Manual external session:</strong> This Challenge uses externally referenced evidence. You will move directly to review and start.
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', marginTop: '40px' }}>
                <button className="btn-logout" style={{ maxWidth: '120px' }} onClick={() => setStep(1)}>Back</button>
                <button 
                  className="btn-primary" 
                  style={{ maxWidth: '180px', marginTop: 0 }} 
                  disabled={!selectedBenchmark} 
                  onClick={async () => {
                    if (isManualExternal) {
                      await handleComposeAndValidateManual();
                    } else {
                      setStep(3);
                    }
                  }}
                >
                  {isManualExternal ? 'Review Session Shell' : 'Continue'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Select Evidence Source Reference */}
          {step === 3 && (
            <div>
              <h3 style={{ color: '#fff', fontSize: '20px', margin: '0 0 20px 0' }}>Step 3: Select Evidence Source Reference</h3>
              <p style={{ color: '#888', fontSize: '14px', marginBottom: '30px' }}>
                Select the source reference where external evidence is produced or documented.
              </p>
              
              <div className="form-group">
                <label className="form-label">Evidence Source Reference</label>
                <select
                  value={selectedTool}
                  onChange={(e) => setSelectedTool(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', height: '45px', padding: '10px' }}
                >
                  <option value="">-- Choose Evidence Source Reference --</option>
                  {tools.map((t) => <option key={t.id} value={t.manifest_id}>{t.name} ({t.manifest_id})</option>)}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '40px' }}>
                <button className="btn-logout" style={{ maxWidth: '120px' }} onClick={() => setStep(2)}>Back</button>
                <button className="btn-primary" style={{ maxWidth: '160px', marginTop: 0 }} disabled={!selectedTool} onClick={() => setStep(4)}>Continue</button>
              </div>
            </div>
          )}

          {/* STEP 4: Select Target Source */}
          {step === 4 && (
            <div>
              <h3 style={{ color: '#fff', fontSize: '20px', margin: '0 0 20px 0' }}>Step 4: Select Target Source</h3>
              <p style={{ color: '#888', fontSize: '14px', marginBottom: '30px' }}>
                Select the declared target source or environment reference for this session.
              </p>
              
              <div className="form-group">
                <label className="form-label">Target Source</label>
                <select
                  value={selectedTarget}
                  onChange={(e) => setSelectedTarget(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', height: '45px', padding: '10px' }}
                >
                  <option value="">-- Choose Target Source --</option>
                  {targets.map((t) => <option key={t.id} value={t.manifest_id}>{t.name} ({t.manifest_id})</option>)}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '40px' }}>
                <button className="btn-logout" style={{ maxWidth: '120px' }} onClick={() => setStep(3)}>Back</button>
                <button 
                  className="btn-primary" 
                  style={{ maxWidth: '240px', marginTop: 0 }} 
                  disabled={!selectedTarget} 
                  onClick={handleComposeAndValidateStandard}
                >
                  Review Session Shell
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Review Session Shell */}
          {step === 5 && (
            <div>
              <h3 style={{ color: '#fff', fontSize: '20px', margin: '0 0 20px 0' }}>Step {isManualExternal ? 3 : 5}: Review Session Shell</h3>
              
              {validationErrors.length > 0 ? (
                <div>
                  <div style={{ color: '#ff3b30', background: 'rgba(255,59,48,0.1)', padding: '15px', borderRadius: '8px', border: '1px solid rgba(255,59,48,0.2)', marginBottom: '30px' }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '15px' }}>Setup or Compatibility Issues:</h4>
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', lineHeight: '1.6' }}>
                      {validationErrors.map((err, i) => <li key={i}>{err}</li>)}
                    </ul>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn-logout" style={{ maxWidth: '180px' }} onClick={() => { setStep(isManualExternal ? 2 : 4); setValidationErrors([]); }}>Adjust Selections</button>
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ color: '#34c759', background: 'rgba(52,199,89,0.1)', padding: '15px', borderRadius: '8px', border: '1px solid rgba(52,199,89,0.2)', marginBottom: '20px', fontSize: '14px' }}>
                    Session shell metadata is ready for evidence tracking.
                  </div>
                  
                  {dryRunReport && !isManualExternal && (
                    <div style={{ background: '#0b0c10', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', padding: '20px', marginBottom: '30px' }}>
                      <h4 style={{ color: '#fff', margin: '0 0 15px 0', fontSize: '15px' }}>Readiness Check Parameters:</h4>
                      <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
                        <tbody>
                          <tr>
                            <td style={{ color: '#888', borderBottom: '1px solid #1f2833', padding: '10px 0' }}>Expected Test Cases:</td>
                            <td style={{ color: '#fff', borderBottom: '1px solid #1f2833', padding: '10px 0' }}><strong>{dryRunReport.expected_samples}</strong></td>
                          </tr>
                          <tr>
                            <td style={{ color: '#888', borderBottom: '1px solid #1f2833', padding: '10px 0' }}>Estimated Duration:</td>
                            <td style={{ color: '#fff', borderBottom: '1px solid #1f2833', padding: '10px 0' }}><strong>{dryRunReport.estimated_duration_seconds} seconds</strong></td>
                          </tr>
                          <tr>
                            <td style={{ color: '#888', padding: '10px 0' }}>Metrics to Extract:</td>
                            <td style={{ color: '#66fcf1', padding: '10px 0' }}><strong>{dryRunReport.metrics_to_extract?.join(', ')}</strong></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {selectedArenaContext && (
                    <div style={{ background: '#0b0c10', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', padding: '20px', marginBottom: '30px' }}>
                      <h4 style={{ color: '#fff', margin: '0 0 15px 0', fontSize: '15px' }}>Arena Context</h4>
                      <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
                        <tbody>
                          <tr>
                            <td style={{ color: '#888', borderBottom: '1px solid #1f2833', padding: '10px 0' }}>Arena:</td>
                            <td style={{ color: '#fff', borderBottom: '1px solid #1f2833', padding: '10px 0' }}><strong>{selectedArenaContext.name}</strong></td>
                          </tr>
                          <tr>
                            <td style={{ color: '#888', borderBottom: '1px solid #1f2833', padding: '10px 0' }}>Type:</td>
                            <td style={{ color: '#fff', borderBottom: '1px solid #1f2833', padding: '10px 0' }}><strong>{selectedArenaContext.arena_type.replace(/_/g, ' ')}</strong></td>
                          </tr>
                          <tr>
                            <td style={{ color: '#888', padding: '10px 0' }}>Source:</td>
                            <td style={{ color: '#fff', padding: '10px 0' }}><strong>{selectedArenaContext.source_name || 'Not declared'}</strong></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {isManualExternal && (
                    <div style={{ background: '#0b0c10', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', padding: '20px', marginBottom: '30px' }}>
                      <h4 style={{ color: '#fff', margin: '0 0 15px 0', fontSize: '15px' }}>Manual Session Parameters:</h4>
                      <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
                        <tbody>
                          <tr>
                            <td style={{ color: '#888', borderBottom: '1px solid #1f2833', padding: '10px 0' }}>Selected Model:</td>
                            <td style={{ color: '#fff', borderBottom: '1px solid #1f2833', padding: '10px 0' }}><strong>{selectedModel}</strong></td>
                          </tr>
                          <tr>
                            <td style={{ color: '#888', padding: '10px 0' }}>Selected Challenge:</td>
                            <td style={{ color: '#fff', padding: '10px 0' }}><strong>{selectedBenchmark}</strong></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  <p style={{ color: '#888', fontSize: '13px', marginBottom: '20px', lineHeight: '1.6' }}>
                    Saving the session shell keeps a reference for audit and reporting. Execution remains external; LabLex organizes evidence, results, reports, and governance.
                  </p>
                  
                  {submitError && <div className="error-message" style={{ marginBottom: '20px', color: '#ff3b30' }}>{submitError}</div>}
                  
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn-logout" style={{ maxWidth: '120px' }} disabled={isSubmitting} onClick={() => setStep(isManualExternal ? 2 : 4)}>Back</button>
                    <button className="btn-primary" style={{ maxWidth: '280px', marginTop: 0 }} disabled={isSubmitting} onClick={handleLockAndStartRun}>
                      {isSubmitting ? 'Creating Session Shell...' : 'Create Session Shell'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      )}
    </Layout>
  );
}
