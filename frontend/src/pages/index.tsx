import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../components/Layout';
import { fetchWithAuth } from '../services/api';

interface QuotaData {
  max_concurrent_runs: number;
  current_concurrent_runs: number;
  max_monthly_runs: number;
  current_monthly_runs: number;
  rate_limit_per_minute: number;
}

interface RunItem {
  id: string;
  runspec_id: string;
  status: string;
  created_at: string;
}

interface ComparisonItem {
  id: string;
  name: string;
  created_at: string;
  runs: string[];
}

interface AuditLogItem {
  id: string;
  actor_id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  timestamp: string;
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

export default function Home() {
  const router = useRouter();
  const [quota, setQuota] = useState<QuotaData | null>(null);
  const [runs, setRuns] = useState<RunItem[]>([]);
  const [comparisons, setComparisons] = useState<ComparisonItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [totalRuns, setTotalRuns] = useState(0);
  const [totalComparisons, setTotalComparisons] = useState(0);
  const [totalAuditEvents, setTotalAuditEvents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<string>('');

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [quotaData, runsData, compData, auditData] = await Promise.all([
        fetchWithAuth('/api/v1/runs/quota'),
        fetchWithAuth('/api/v1/runs?limit=100'),
        fetchWithAuth('/api/v1/comparisons?limit=5'),
        fetchWithAuth('/api/v1/audit-logs?limit=5')
      ]);
      setQuota(quotaData);
      setRuns(runsData.items || []);
      setTotalRuns(runsData.total_count || 0);
      setComparisons(compData.items || []);
      setTotalComparisons(compData.total_count || 0);
      setAuditLogs(auditData.items || []);
      setTotalAuditEvents(auditData.total_count || 0);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err: any) {
      setError(err.message || 'Dashboard data is temporarily unavailable. Existing sessions and governance records remain preserved.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Safe normalized counts based strictly on actual data status
  const waitingForEvidenceCount = runs.filter(
    r => r.status && r.status.toUpperCase() === 'PENDING_EVIDENCE'
  ).length;

  const completedCount = runs.filter(
    r => r.status && r.status.toLowerCase() === 'completed'
  ).length;

  // Reports ready: evidence-recorded runs + saved comparisons
  const reportReadyItems = completedCount + totalComparisons;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };

  const getActionLabel = (actionName: string) => {
    switch (actionName) {
      case 'trigger_run':
        return 'Session Configured';
      case 'trigger_batch_runs':
        return 'Batch Sessions Started';
      case 'record_evidence':
        return 'Evidence Received';
      case 'create_arena_comparison':
        return 'Arena Comparison Created';
      case 'create_comparison':
        return 'Comparison Created';
      default:
        return actionName;
    }
  };

  const getActionBadgeClass = (actionName: string) => {
    switch (actionName) {
      case 'trigger_run':
      case 'trigger_batch_runs':
        return 'badge-run';
      case 'record_evidence':
        return 'badge-evidence';
      case 'create_arena_comparison':
      case 'create_comparison':
        return 'badge-compare';
      default:
        return 'badge-default';
    }
  };

  if (loading) {
    return (
      <Layout activeTab="dashboard">
        <div className="loader">Loading dashboard activity...</div>
        <style jsx>{`
          .loader {
            color: var(--accent-color);
            text-align: center;
            padding: 80px;
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 0.5px;
          }
        `}</style>
      </Layout>
    );
  }

  return (
    <Layout activeTab="dashboard">
      <div className="command-center-container">
        
        {/* Header Badges & Dashboard Snapshot Banner */}
        <div className="banner-row">
          <div className="status-banner">
            <span className="banner-icon">📡</span>
            <div>
              <strong>Dashboard Active</strong>
              <p>Evaluation activity, evidence, reports, and governance summaries are available for review.</p>
            </div>
          </div>
          
          <div className="security-banner">
            <span className="banner-icon">🛡️</span>
            <div>
              <strong>External Boundary Active</strong>
              <p>Execution is external. LabLex records, displays, normalizes, compares, reports, and governs the evaluation.</p>
            </div>
          </div>
        </div>

        {/* Review Console Overview Hero Section */}
        <div className="card hero-card">
          <div className="hero-content">
            <h3 className="hero-title">Review Console Overview</h3>
            <p className="hero-subtitle">
              Use the evidence-bound dashboard for recorded evidence, review status, and traceability overview. Execution remains external; LabLex organizes evidence, results, reports, and governance.
            </p>
            <div className="hero-actions">
              <Link href="/runs/create" className="hero-btn primary-cta">
                🚀 Start Evaluation Arena
              </Link>
              <Link href="/runs" className="hero-btn secondary-cta-btn">
                Session History
              </Link>
            </div>
          </div>
          <div className="hero-visual">🎛️</div>
        </div>

        {/* System Status Metrics Cards */}
        <div className="metrics-grid">
          <div className="metric-card">
            <span className="metric-title">Active Sessions</span>
            <div className="metric-value">{totalRuns}</div>
            <span className="metric-subtitle">Evidence sessions tracked in LabLex</span>
          </div>

          <div className="metric-card warning-metric">
            <span className="metric-title">Evidence Received</span>
            <div className="metric-value">{waitingForEvidenceCount}</div>
            <span className="metric-subtitle">Sessions waiting for supplied evidence</span>
          </div>

          <div className="metric-card success-metric">
            <span className="metric-title">Recent Results</span>
            <div className="metric-value">{completedCount}</div>
            <span className="metric-subtitle">Evidence-recorded result summaries</span>
          </div>

          <div className="metric-card">
            <span className="metric-title">Evaluation Arena</span>
            <div className="metric-value">{totalComparisons}</div>
            <span className="metric-subtitle">Recorded comparison readiness</span>
          </div>

          <div className="metric-card">
            <span className="metric-title">Reports Ready</span>
            <div className="metric-value">{reportReadyItems}</div>
            <span className="metric-subtitle">Evidence-bound reports ready to review</span>
          </div>

          <div className="metric-card">
            <span className="metric-title">Governance Activity</span>
            <div className="metric-value">{totalAuditEvents}</div>
            <span className="metric-subtitle">Governance records preserved by LabLex</span>
          </div>
        </div>

        {/* Operational Resource Usage & Quotas */}
        <div className="card quota-card-wrapper">
          <div className="card-header">
            <h4>Session Capacity Snapshot</h4>
            <div className="snapshot-timestamp">Last Refreshed: {lastRefreshed}</div>
          </div>
          <div className="quota-grid">
            <div className="quota-bar-card">
              <div className="quota-text-row">
                <span className="quota-label">Active Concurrent Sessions</span>
                <span className="quota-fraction">{quota?.current_concurrent_runs} / {quota?.max_concurrent_runs}</span>
              </div>
              <div className="progress-bar-container">
                <div 
                  className="progress-bar active-run-bar" 
                  style={{ width: `${Math.min(100, ((quota?.current_concurrent_runs || 0) / (quota?.max_concurrent_runs || 5)) * 100)}%` }}
                />
              </div>
            </div>

            <div className="quota-bar-card">
              <div className="quota-text-row">
                <span className="quota-label">Monthly Sessions Consumed</span>
                <span className="quota-fraction">{quota?.current_monthly_runs} / {quota?.max_monthly_runs}</span>
              </div>
              <div className="progress-bar-container">
                <div 
                  className="progress-bar monthly-run-bar" 
                  style={{ width: `${Math.min(100, ((quota?.current_monthly_runs || 0) / (quota?.max_monthly_runs || 100)) * 100)}%` }}
                />
              </div>
            </div>

            <div className="quota-info-card">
              <span className="quota-label">Dashboard Request Allowance</span>
              <div className="quota-value-display">
                <span className="ping-dot"></span>
                <strong>{quota?.rate_limit_per_minute}</strong>
                <span className="unit-label">req/min</span>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Workflow Rail (Interactive/visual status path) */}
        <div className="card workflow-card">
          <h4>External-First Evaluation Flow</h4>
          <div className="workflow-rail">
            <div className="workflow-step">
              <div className="step-circle step-done">1</div>
              <span className="step-name">Evaluation Arena</span>
              <span className="step-label">Select challenge and participant context</span>
            </div>
            <div className="rail-arrow">➔</div>
            <div className="workflow-step">
              <div className="step-circle step-done">2</div>
              <span className="step-name">Session Readiness</span>
              <span className="step-label">Prepare evidence session</span>
            </div>
            <div className="rail-arrow">➔</div>
            <div className="workflow-step">
              <div className="step-circle step-active">3</div>
              <span className="step-name">Evidence Received</span>
              <span className="step-label">Record external evidence</span>
            </div>
            <div className="rail-arrow">➔</div>
            <div className="workflow-step">
              <div className="step-circle">4</div>
              <span className="step-name">Recent Results</span>
              <span className="step-label">Show normalized recorded values</span>
            </div>
            <div className="rail-arrow">➔</div>
            <div className="workflow-step">
              <div className="step-circle">5</div>
              <span className="step-name">Compare Sessions</span>
              <span className="step-label">Compare recorded evidence summaries</span>
            </div>
            <div className="rail-arrow">➔</div>
            <div className="workflow-step">
              <div className="step-circle">6</div>
              <span className="step-name">Reports Ready</span>
              <span className="step-label">Prepare evidence-bound reports</span>
            </div>
            <div className="rail-arrow">➔</div>
            <div className="workflow-step">
              <div className="step-circle">7</div>
              <span className="step-name">Governance Activity</span>
              <span className="step-label">Preserve governance records</span>
            </div>
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="card actions-card">
          <h4>Dashboard Shortcuts</h4>
          <div className="actions-grid">
            <Link href="/runs" className="action-button-card">
              <span className="action-icon">📋</span>
              <div className="action-desc">
                <strong>Session History</strong>
                <p>Review active and historical sessions</p>
              </div>
            </Link>
            <Link href="/runs" className="action-button-card">
              <span className="action-icon">📊</span>
              <div className="action-desc">
                <strong>Evidence Received</strong>
                <p>View supplied evidence and recorded values</p>
              </div>
            </Link>
            <Link href="/comparisons/arena" className="action-button-card">
              <span className="action-icon">⚔️</span>
              <div className="action-desc">
                <strong>Evaluation Arena</strong>
                <p>Compare recorded session summaries</p>
              </div>
            </Link>
            <Link href="/audit" className="action-button-card">
              <span className="action-icon">🛡️</span>
              <div className="action-desc">
                <strong>Governance Activity</strong>
                <p>Inspect preserved governance records</p>
              </div>
            </Link>
            <Link href="/registry" className="action-button-card">
              <span className="action-icon">⚙️</span>
              <div className="action-desc">
                <strong>Arenas & Models</strong>
                <p>Manage evaluation supporting records</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Activity Stream Ledgers */}
        <div className="activity-row-layout">
          {/* Column A: Session History */}
          <div className="card activity-card">
            <h4>Session History</h4>
            {runs.length === 0 ? (
              <p className="empty-msg">Start your first evaluation arena to watch evidence, results, reports, and governance in one place.</p>
            ) : (
              <div className="activity-list">
                {runs.slice(0, 5).map(run => (
                  <div key={run.id} className="activity-item">
                    <div className="activity-info">
                      <strong>session:{run.id.substring(0, 8)}</strong>
                      <span className="activity-time">{formatDate(run.created_at)}</span>
                    </div>
                    <div className="activity-action-pill">
                      <span className={`status-pill status-${run.status}`}>{getStatusDisplayLabel(run.status)}</span>
                      <Link href={`/runs/${run.id}`} className="activity-link">Details</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Column B: Recent Results */}
          <div className="card activity-card">
            <h4>Recent Results</h4>
            {comparisons.length === 0 ? (
              <p className="empty-msg">No recent result summaries are ready yet.</p>
            ) : (
              <div className="activity-list">
                {comparisons.slice(0, 5).map(comp => {
                  const isArena = comp.runs && comp.runs.length > 2;
                  const linkHref = isArena ? `/comparisons/arena/${comp.id}` : `/comparisons/${comp.id}`;

                  return (
                    <div key={comp.id} className="activity-item">
                      <div className="activity-info">
                        <strong className="comp-name" title={comp.name}>{comp.name}</strong>
                        <span className="activity-time">{formatDate(comp.created_at)}</span>
                      </div>
                      <div className="activity-action-pill">
                        <Link href={linkHref} className="activity-link">View</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Column C: Governance Activity */}
          <div className="card activity-card">
            <h4>Governance Activity</h4>
            {auditLogs.length === 0 ? (
              <p className="empty-msg">No governance activity recorded yet.</p>
            ) : (
              <div className="activity-list">
                {auditLogs.slice(0, 5).map(log => (
                  <div key={log.id} className="activity-item">
                    <div className="activity-info">
                      <span className={`activity-action-badge ${getActionBadgeClass(log.action)}`}>
                        {getActionLabel(log.action)}
                      </span>
                      <span className="activity-time">{formatDate(log.timestamp)}</span>
                    </div>
                    <span className="activity-actor" title="Source Reference">System event</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      <style jsx>{`
        .command-center-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
          margin-top: 10px;
        }

        /* Banner Row */
        .banner-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .status-banner, .security-banner {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          border-radius: 12px;
        }
        .status-banner {
          background: rgba(69, 243, 255, 0.03);
          border: 1px solid rgba(69, 243, 255, 0.15);
        }
        .security-banner {
          background: rgba(52, 199, 89, 0.03);
          border: 1px solid rgba(52, 199, 89, 0.15);
        }
        .banner-icon {
          font-size: 22px;
        }
        .status-banner strong, .security-banner strong {
          color: #fff;
          font-size: 13px;
          display: block;
          margin-bottom: 2px;
        }
        .status-banner p, .security-banner p {
          margin: 0;
          color: #888;
          font-size: 11px;
        }

        /* Metrics grid */
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
        }
        .metric-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .warning-metric {
          border-color: rgba(255, 149, 0, 0.15);
        }
        .success-metric {
          border-color: rgba(52, 199, 89, 0.15);
        }
        .metric-title {
          font-size: 10px;
          font-weight: 600;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .metric-value {
          font-size: 26px;
          font-weight: 700;
          color: #fff;
          font-family: monospace;
        }
        .metric-subtitle {
          font-size: 11px;
          color: #555;
        }

        /* Cards */
        .card {
          background: var(--card-bg);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 24px;
        }
        .card h4 {
          margin: 0 0 16px 0;
          color: #fff;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.5px;
          border-left: 3px solid var(--accent-color);
          padding-left: 10px;
        }

        /* Quotas card */
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 10px;
        }
        .card-header h4 {
          margin: 0;
          border: none;
          padding: 0;
        }
        .snapshot-timestamp {
          font-size: 11px;
          color: #666;
          font-family: monospace;
        }
        .quota-grid {
          display: grid;
          grid-template-columns: 2fr 2fr 1.5fr;
          gap: 24px;
        }
        .quota-bar-card {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .quota-text-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .quota-label {
          font-size: 11px;
          color: #888;
          font-weight: 500;
        }
        .quota-fraction {
          font-size: 13px;
          color: #fff;
          font-family: monospace;
          font-weight: 600;
        }
        .progress-bar-container {
          background: rgba(255, 255, 255, 0.05);
          height: 6px;
          border-radius: 3px;
          overflow: hidden;
        }
        .progress-bar {
          height: 100%;
          border-radius: 3px;
        }
        .active-run-bar {
          background: linear-gradient(90deg, #7928ca, var(--accent-color));
        }
        .monthly-run-bar {
          background: linear-gradient(90deg, #ff0080, #7928ca);
        }
        .quota-info-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          border-left: 1px solid rgba(255, 255, 255, 0.05);
          padding-left: 24px;
        }
        .quota-value-display {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .ping-dot {
          width: 6px;
          height: 6px;
          background-color: var(--success-color);
          border-radius: 50%;
          display: inline-block;
          box-shadow: 0 0 6px var(--success-color);
        }
        .quota-value-display strong {
          color: #fff;
          font-size: 20px;
          font-family: monospace;
        }
        .unit-label {
          font-size: 11px;
          color: #555;
        }

        /* Active Workflow Rail */
        .workflow-card {
          border-color: rgba(69, 243, 255, 0.08);
        }
        .workflow-rail {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 10px;
          overflow-x: auto;
          padding-bottom: 8px;
        }
        .workflow-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          min-width: 100px;
        }
        .step-circle {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #888;
          font-size: 11px;
          font-weight: 600;
          display: flex;
          justify-content: center;
          align-items: center;
          margin-bottom: 8px;
        }
        .step-done {
          background: rgba(52, 199, 89, 0.1);
          border-color: rgba(52, 199, 89, 0.3);
          color: var(--success-color);
        }
        .step-active {
          background: rgba(69, 243, 255, 0.1);
          border-color: var(--accent-color);
          color: var(--accent-color);
          box-shadow: 0 0 8px rgba(69, 243, 255, 0.2);
        }
        .step-name {
          font-size: 11px;
          font-weight: 600;
          color: #fff;
          margin-bottom: 2px;
        }
        .step-label {
          font-size: 9px;
          color: #555;
          max-width: 90px;
          line-height: 1.2;
        }
        .rail-arrow {
          color: #333;
          font-size: 14px;
        }

        /* Action launchpad */
        .actions-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 16px;
        }
        @media (max-width: 1200px) {
          .actions-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        @media (max-width: 768px) {
          .actions-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Review Console Overview hero styles */
        .hero-card {
          background: linear-gradient(135deg, rgba(69, 243, 255, 0.04) 0%, rgba(121, 40, 202, 0.04) 100%);
          border: 1px solid rgba(69, 243, 255, 0.15);
          position: relative;
          overflow: hidden;
          padding: 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }
        .hero-card::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(69, 243, 255, 0.02) 0%, transparent 70%);
          pointer-events: none;
        }
        .hero-content {
          max-width: 70%;
          position: relative;
          z-index: 1;
        }
        .hero-title {
          font-size: 24px;
          font-weight: 700;
          color: #fff;
          margin: 0 0 10px 0;
          letter-spacing: 0.5px;
        }
        .hero-subtitle {
          font-size: 13px;
          color: #aaa;
          margin: 0 0 20px 0;
          line-height: 1.6;
        }
        .hero-actions {
          display: flex;
          gap: 16px;
        }
        .hero-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 24px;
          font-size: 13px;
          font-weight: 600;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .primary-cta {
          background: linear-gradient(90deg, #00f2fe 0%, #4facfe 100%);
          color: #0b0c10;
          border: none;
          box-shadow: 0 4px 15px rgba(69, 243, 255, 0.25);
        }
        .primary-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(69, 243, 255, 0.4);
        }
        .secondary-cta-btn {
          background: rgba(255, 255, 255, 0.05);
          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .secondary-cta-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          transform: translateY(-1px);
        }
        .hero-visual {
          width: 25%;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 70px;
          user-select: none;
          filter: drop-shadow(0 0 20px rgba(69, 243, 255, 0.15));
          animation: pulse 4s infinite ease-in-out;
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
        }
        .action-button-card {
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 10px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 14px;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .action-button-card:hover {
          border-color: rgba(69, 243, 255, 0.2);
          background: rgba(69, 243, 255, 0.03);
          transform: translateY(-1px);
        }
        .action-icon {
          font-size: 20px;
        }
        .action-desc strong {
          color: #fff;
          font-size: 13px;
          display: block;
          margin-bottom: 2px;
        }
        .action-desc p {
          margin: 0;
          color: #666;
          font-size: 11px;
        }

        /* Activity streams row */
        .activity-row-layout {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 20px;
        }
        .activity-card {
          flex-grow: 1;
        }
        .empty-msg {
          color: #444;
          font-size: 12px;
          text-align: center;
          padding: 30px 0;
        }
        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .activity-item {
          background: rgba(11, 12, 16, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          padding: 10px 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .activity-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-width: 60%;
        }
        .activity-info strong {
          color: #fff;
          font-size: 12px;
        }
        .comp-name {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .activity-time {
          font-size: 10px;
          color: #555;
          font-family: monospace;
        }
        .activity-action-pill {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .status-pill {
          font-size: 9px;
          font-weight: 700;
          text-transform: uppercase;
          padding: 2px 6px;
          border-radius: 10px;
          letter-spacing: 0.5px;
        }
        .status-completed {
          background: rgba(52, 199, 89, 0.1);
          color: var(--success-color);
          border: 1px solid rgba(52, 199, 89, 0.2);
        }
        .status-PENDING_EVIDENCE, .status-pending_evidence {
          background: rgba(255, 149, 0, 0.1);
          color: #ff9500;
          border: 1px solid rgba(255, 149, 0, 0.2);
        }
        .status-running {
          background: rgba(0, 122, 255, 0.1);
          color: #007aff;
          border: 1px solid rgba(0, 122, 255, 0.2);
        }
        .status-failed, .status-normalization_failed {
          background: rgba(255, 59, 48, 0.1);
          color: var(--danger-color);
          border: 1px solid rgba(255, 59, 48, 0.2);
        }
        .activity-link {
          font-size: 11px;
          color: var(--accent-color);
          text-decoration: none;
          font-weight: 600;
        }
        .activity-link:hover {
          text-decoration: underline;
        }
        .activity-action-badge {
          font-size: 10px;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 4px;
          width: fit-content;
        }
        .activity-action-badge.badge-run {
          background: rgba(69, 243, 255, 0.1);
          color: var(--accent-color);
        }
        .activity-action-badge.badge-evidence {
          background: rgba(52, 199, 89, 0.1);
          color: var(--success-color);
        }
        .activity-action-badge.badge-compare {
          background: rgba(255, 149, 0, 0.1);
          color: #ff9500;
        }
        .activity-action-badge.badge-default {
          background: rgba(255, 255, 255, 0.05);
          color: #888;
        }
        .activity-actor {
          font-size: 10px;
          color: #888;
          font-family: monospace;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100px;
        }
      `}</style>
    </Layout>
  );
}
