import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { getRun, getRunResults, getRunAuditTrail, fetchWithAuth } from '../../../services/api';

interface AuditItem {
  id: string;
  actor_id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  details: any;
  timestamp: string;
}

export default function RunReport() {
  const router = useRouter();
  const { id } = router.query;
  const [run, setRun] = useState<any>(null);
  const [results, setResults] = useState<any>(null);
  const [runspec, setRunspec] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatedAt] = useState<string>(new Date().toLocaleString());

  useEffect(() => {
    if (!id) return;

    async function loadReportData() {
      try {
        setLoading(true);
        // 1. Fetch session details
        const runData = await getRun(id as string);
        setRun(runData);

        // 2. Fetch locked plan records (Challenge & Model)
        if (runData.runspec_id) {
          const rsData = await fetchWithAuth(`/api/v1/runspecs/${runData.runspec_id}`);
          setRunspec(rsData);
        }

        // 3. Fetch session results
        if (runData.status === 'completed') {
          const resultsData = await getRunResults(id as string);
          setResults(resultsData);
        }

        // 4. Fetch Audit logs for Governance
        const auditData = await getRunAuditTrail(id as string, 50);
        setAuditLogs(auditData.items || []);
        
      } catch (err: any) {
        setError('Evidence-bound report data could not be loaded. No external execution was started.');
      } finally {
        setLoading(false);
      }
    }

    loadReportData();
  }, [id]);

  if (loading) {
    return (
      <Layout activeTab="reports">
        <div className="loader-container">
          <div className="loader">Loading recorded comparison data.</div>
        </div>
        <style jsx>{`
          .loader-container {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 400px;
            color: #888;
          }
        `}</style>
      </Layout>
    );
  }

  if (error || !run) {
    return (
      <Layout activeTab="reports">
        <div className="error-container">
          <h3>Evidence-Bound Report Error</h3>
          <p>{error || 'Evidence-bound report data could not be loaded. No external execution was started.'}</p>
          <button onClick={() => router.push(`/runs/${id}`)} className="btn-back">
            Back to Session Details
          </button>
        </div>
        <style jsx>{`
          .error-container {
            text-align: center;
            padding: 60px;
          }
          .btn-back {
            background: var(--accent-color);
            color: #0b0c10;
            border: none;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
            margin-top: 15px;
          }
        `}</style>
      </Layout>
    );
  }

  const modelSnap = runspec?.snapshots?.model;
  const challengeSnap = runspec?.snapshots?.benchmark;
  const challengeName = challengeSnap?.name || runspec?.components?.benchmark || 'Unknown Challenge';
  const modelName = modelSnap?.name || runspec?.components?.model || 'Unknown Model';
  const metricsMeta = challengeSnap?.metrics || {};

  // Formulate warnings/status
  const isCompleted = run.status === 'completed';
  const hasResults = !!results;
  const isEvidenceExpired = results?.raw_result?.storage_status === 'expired';
  const hasEvidenceMetadata = !!results?.evidence_metadata;

  const getDirectionLabel = (direction: string | null) => {
    if (!direction) return 'Direction unknown';
    switch (direction) {
      case 'higher_is_better':
        return 'Higher is better';
      case 'lower_is_better':
        return 'Lower is better';
      case 'target_value':
        return 'Target value contract';
      case 'pass_fail':
        return 'Pass/Fail constraint';
      default:
        return direction;
    }
  };

  const getDirectionClass = (direction: string | null) => {
    if (!direction) return 'unknown';
    return direction;
  };

  const printReport = () => {
    window.print();
  };

  return (
    <Layout activeTab="reports">
      <div className="print-report-shell">
        <div className="report-actions-bar">
          <button onClick={() => router.push(`/runs/${id}`)} className="action-btn-back">
            Ã¢â€ Â Back to Session
          </button>
          <button onClick={printReport} className="action-btn-print">
            Print / Save PDF Ã¢Â¬â€¡
          </button>
        </div>

        <div className="report-page">
          {/* 1. Report Header */}
          <div className="report-header">
            <div className="header-top">
              <span className="report-badge">Evidence-Bound Report</span>
              <div className="status-badges">
                <span className={`badge-status ${run.status}`}>
                  {run.status.replace('_', ' ').toUpperCase()}
                </span>
                {hasResults && hasEvidenceMetadata && (
                  <span className="badge-attested">EVIDENCE AVAILABLE</span>
                )}
                {isEvidenceExpired && (
                  <span className="badge-expired">EVIDENCE ARCHIVED</span>
                )}
              </div>
            </div>
            
            <h1 className="report-title">Evidence-Bound Summary: {modelName}</h1>
            <p className="report-subtitle">Challenge: {challengeName}</p>
            
            <div className="header-meta-grid">
              <div className="meta-item">
                <span className="meta-label">Session ID:</span>
                <span className="meta-val-mono">{run.id}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Report View Time:</span>
                <span className="meta-val">{generatedAt}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Started:</span>
                <span className="meta-val">{new Date(run.created_at).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* 2. Executive Summary */}
          <div className="report-card">
            <h3 className="card-title-bordered">Executive Summary</h3>
            <p className="summary-text">
              External execution remains outside LabLex. Reports summarize supplied evidence, recorded values, limitations, and governance history. This report summarizes the session state, evidence, recorded values, and governance context for <strong>{modelName}</strong> on the <strong>{challengeName}</strong> challenge. LabLex records supplied evidence references and states only.
            </p>
            
            <div className="summary-metrics-badges">
              <div className="summary-badge-item">
                <span className="badge-label">Completeness:</span>
                <span className={`badge-value ${isCompleted ? 'success' : 'pending'}`}>
                  {isCompleted ? 'COMPLETED' : 'INCOMPLETE'}
                </span>
              </div>
              <div className="summary-badge-item">
                <span className="badge-label">Evidence Status:</span>
                <span className={`badge-value ${hasResults ? (isEvidenceExpired ? 'expired' : 'success') : 'missing'}`}>
                  {hasResults ? (isEvidenceExpired ? 'EXPIRED' : 'EVIDENCE AVAILABLE') : 'EVIDENCE MISSING'}
                </span>
              </div>
            </div>

            {isEvidenceExpired && (
              <div className="report-warning-banner">
                <strong>Ã¢Å¡Â Ã¯Â¸Â Warning:</strong> Evidence archived: sample-level references for this session are no longer available under the retention policy. Evidence records are preserved according to policy.
              </div>
            )}
            
            {!hasResults && isCompleted && (
              <div className="report-warning-banner info">
                <strong>Ã°Å¸â€™Â¡ Information:</strong> No comparable recorded values yet. Missing evidence prevents comparison for this field.
              </div>
            )}
          </div>

          {/* 3. Recorded Result Summary */}
          {hasResults && results.metrics_summary && (
            <div className="report-card">
              <h3 className="card-title-bordered">Recorded Metrics</h3>
              <div className="scores-grid">
                {Object.entries(results.metrics_summary).map(([key, val]: [string, any]) => {
                  const meta = metricsMeta[key] || {};
                  const direction = meta.direction || null;
                  const targetVal = meta.target_value || null;

                  return (
                    <div key={key} className="score-capsule">
                      <span className="score-name">{key}</span>
                      <span className="score-value">
                        {typeof val === 'number' ? val.toFixed(4) : String(val)}
                      </span>
                      <span className={`score-direction ${getDirectionClass(direction)}`}>
                        {getDirectionLabel(direction)}
                        {targetVal !== null && ` (Target: ${targetVal})`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Evidence Summary */}
          {hasResults && hasEvidenceMetadata && (
            <div className="report-card">
              <h3 className="card-title-bordered">Evidence Summary</h3>
              <div className="evidence-details-grid">
                <div className="evidence-field">
                  <span className="field-label">Evidence Statement:</span>
                  <span className="field-val success">Evidence available</span>
                </div>
                <div className="evidence-field">
                  <span className="field-label">Recorded public value:</span>
                  <span className="field-val">{results.evidence_metadata.public_score ?? 'N/A'}</span>
                </div>
                <div className="evidence-field">
                  <span className="field-label">Recorded private value:</span>
                  <span className="field-val">{results.evidence_metadata.private_score ?? 'N/A'}</span>
                </div>
                <div className="evidence-field">
                  <span className="field-label">External position reference:</span>
                  <span className="field-val">{results.evidence_metadata.external_position_reference ?? 'N/A'}</span>
                </div>
              </div>
              <p className="notes-box" style={{ gridColumn: '1 / -1', marginTop: '2px' }}>
                External position references are user-supplied or evidence-bound references. LabLex does not verify {'official rank'}{'ings'}.
              </p>
              
              {results.evidence_metadata.notes && (
                <div className="evidence-notes-section">
                  <h5>Limitation note / evidence notes:</h5>
                  <p className="notes-box">{results.evidence_metadata.notes}</p>
                </div>
              )}
            </div>
          )}

          {/* 5. Governance Summary */}
          <div className="report-card">
            <h3 className="card-title-bordered">Governance Log Preview</h3>
            {auditLogs.length === 0 ? (
              <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>No governance references recorded for this session.</p>
            ) : (
              <div className="gov-timeline">
                {auditLogs.map((log) => (
                  <div key={log.id} className="gov-item">
                    <div className="gov-marker"></div>
                    <div className="gov-content">
                      <div className="gov-header-row">
                        <span className="gov-action">{log.action.replace('_', ' ').toUpperCase()}</span>
                        <span className="gov-time">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                      <div className="gov-details-row">
                        <span>Source Reference: <strong className="actor-mono">System event</strong></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        /* Global report studio overrides */
        .print-report-shell {
          max-width: 900px;
          margin: 0 auto;
          width: 100%;
        }
        .report-actions-bar {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .action-btn-back {
          background: transparent;
          border: 1px solid rgba(255,255,255,0.15);
          color: #c5c6c7;
          border-radius: 6px;
          padding: 8px 16px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }
        .action-btn-back:hover {
          border-color: #fff;
          color: #fff;
        }
        .action-btn-print {
          background: linear-gradient(90deg, #1f2833, var(--accent-color));
          border: none;
          color: #0b0c10;
          border-radius: 6px;
          padding: 8px 20px;
          cursor: pointer;
          font-weight: 600;
          transition: opacity 0.2s;
        }
        .action-btn-print:hover {
          opacity: 0.9;
        }

        .report-page {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 40px;
          backdrop-filter: blur(10px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
          color: var(--text-primary);
        }

        .report-header {
          border-bottom: 2px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 25px;
          margin-bottom: 30px;
        }
        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .report-badge {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 1.5px;
        }
        .status-badges {
          display: flex;
          gap: 8px;
        }
        .badge-status {
          font-size: 10px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 12px;
        }
        .badge-status.completed {
          background: rgba(52, 199, 89, 0.15);
          color: #30d158;
        }
        .badge-status.failed {
          background: rgba(255, 69, 58, 0.15);
          color: #ff453a;
        }
        .badge-status.pending_evidence {
          background: rgba(255, 149, 0, 0.15);
          color: #ff9500;
        }
        .badge-attested {
          font-size: 10px;
          font-weight: 700;
          background: rgba(69, 243, 255, 0.15);
          color: var(--accent-color);
          padding: 3px 8px;
          border-radius: 12px;
        }
        .badge-expired {
          font-size: 10px;
          font-weight: 700;
          background: rgba(255, 69, 58, 0.15);
          color: #ff453a;
          padding: 3px 8px;
          border-radius: 12px;
        }
        .report-title {
          font-size: 26px;
          font-weight: 700;
          margin: 0 0 6px 0;
          color: #fff;
        }
        .report-subtitle {
          font-size: 15px;
          color: #aaa;
          margin: 0 0 20px 0;
        }
        .header-meta-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          background: rgba(11, 12, 16, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          padding: 12px 18px;
        }
        .meta-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .meta-label {
          font-size: 11px;
          color: #666;
          text-transform: uppercase;
        }
        .meta-val {
          font-size: 13px;
          color: #eee;
          font-weight: 500;
        }
        .meta-val-mono {
          font-size: 12px;
          color: #ccc;
          font-family: monospace;
        }

        .report-card {
          background: rgba(31, 40, 51, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 10px;
          padding: 24px;
          margin-bottom: 25px;
        }
        .card-title-bordered {
          font-size: 15px;
          font-weight: 600;
          color: #fff;
          margin: 0 0 15px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 8px;
        }
        .summary-text {
          font-size: 14px;
          line-height: 1.6;
          color: #ccc;
          margin: 0 0 18px 0;
        }
        .summary-metrics-badges {
          display: flex;
          gap: 20px;
        }
        .summary-badge-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }
        .summary-badge-item .badge-label {
          color: #666;
        }
        .summary-badge-item .badge-value {
          font-size: 11px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .summary-badge-item .badge-value.success {
          background: rgba(52, 199, 89, 0.1);
          color: #30d158;
        }
        .summary-badge-item .badge-value.expired {
          background: rgba(255, 69, 58, 0.1);
          color: #ff453a;
        }
        .summary-badge-item .badge-value.pending {
          background: rgba(255, 149, 0, 0.1);
          color: #ff9500;
        }
        .report-warning-banner {
          background: rgba(255, 149, 0, 0.08);
          border: 1px solid rgba(255, 149, 0, 0.2);
          color: #ff9500;
          border-radius: 6px;
          padding: 12px 16px;
          font-size: 13px;
          margin-top: 15px;
          line-height: 1.4;
        }
        .report-warning-banner.info {
          background: rgba(69, 243, 255, 0.08);
          border: 1px solid rgba(69, 243, 255, 0.2);
          color: var(--accent-color);
        }

        .scores-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 15px;
        }
        .score-capsule {
          background: rgba(11, 12, 16, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          padding: 15px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .score-name {
          font-size: 12px;
          color: #888;
          font-weight: 500;
          margin-bottom: 8px;
        }
        .score-value {
          font-size: 22px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 8px;
        }
        .score-direction {
          font-size: 11px;
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 600;
        }
        .score-direction.higher_is_better {
          background: rgba(52, 199, 89, 0.08);
          color: #30d158;
        }
        .score-direction.lower_is_better {
          background: rgba(255, 149, 0, 0.08);
          color: #ff9500;
        }
        .score-direction.unknown {
          background: rgba(255, 255, 255, 0.05);
          color: #666;
        }

        .evidence-details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 20px;
        }
        .evidence-field {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          padding-bottom: 8px;
        }
        .evidence-field .field-label {
          color: #666;
        }
        .evidence-field .field-val {
          color: #eee;
          font-weight: 500;
        }
        .evidence-field .field-val.success {
          color: #30d158;
        }
        .evidence-notes-section {
          background: rgba(11, 12, 16, 0.25);
          border: 1px solid rgba(255,255,255,0.02);
          border-radius: 6px;
          padding: 15px;
        }
        .evidence-notes-section h5 {
          margin: 0 0 8px 0;
          font-size: 12px;
          color: #888;
          text-transform: uppercase;
        }
        .notes-box {
          margin: 0;
          font-size: 13px;
          color: #ccc;
          line-height: 1.5;
          font-style: italic;
        }

        .gov-timeline {
          display: flex;
          flex-direction: column;
          gap: 18px;
          position: relative;
          padding-left: 20px;
          margin-left: 10px;
          border-left: 1px dashed rgba(255, 255, 255, 0.1);
        }
        .gov-item {
          position: relative;
        }
        .gov-marker {
          position: absolute;
          left: -25px;
          top: 4px;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: var(--accent-color);
          box-shadow: 0 0 6px var(--accent-color);
        }
        .gov-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .gov-header-row {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          font-weight: 600;
          color: #fff;
        }
        .gov-time {
          font-size: 11px;
          color: #666;
          font-weight: 400;
        }
        .gov-details-row {
          font-size: 11px;
          color: #888;
        }
        .actor-mono {
          font-family: monospace;
          color: #aaa;
        }

        /* Scoped Media Print Overrides */
        @media print {
          body {
            background: #fff !important;
            color: #000 !important;
          }
          .sidebar, .header-section, .report-actions-bar {
            display: none !important;
          }
          .main-content {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          .report-page {
            background: #fff !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            color: #000 !important;
            backdrop-filter: none !important;
          }
          .report-title {
            color: #000 !important;
          }
          .report-card {
            background: #fff !important;
            border: 1px solid #ddd !important;
            color: #000 !important;
            page-break-inside: avoid;
          }
          .card-title-bordered {
            color: #000 !important;
            border-bottom: 1px solid #ddd !important;
          }
          .score-capsule {
            background: #fff !important;
            border: 1px solid #ddd !important;
            page-break-inside: avoid;
          }
          .score-value {
            color: #000 !important;
          }
          .score-direction.higher_is_better {
            background: #e8f5e9 !important;
            color: #2e7d32 !important;
            border: 1px solid #c8e6c9 !important;
          }
          .score-direction.lower_is_better {
            background: #fff3e0 !important;
            color: #ef6c00 !important;
            border: 1px solid #ffe0b2 !important;
          }
          .score-direction.unknown {
            background: #f5f5f5 !important;
            color: #666 !important;
            border: 1px solid #e0e0e0 !important;
          }
          .header-meta-grid {
            background: #f9f9f9 !important;
            border: 1px solid #eee !important;
          }
          .summary-text {
            color: #333 !important;
          }
          .meta-val, .field-val {
            color: #000 !important;
          }
          .gov-action {
            color: #000 !important;
          }
          .gov-timeline {
            border-left: 1px dashed #ccc !important;
          }
          .gov-marker {
            background: #000 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </Layout>
  );
}