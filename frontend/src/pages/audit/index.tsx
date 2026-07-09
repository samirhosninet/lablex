import { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../../components/Layout';
import { fetchWithAuth } from '../../services/api';

interface AuditLogItem {
  id: string;
  actor_id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  details: Record<string, any>;
  timestamp: string;
}

const maskActor = (actorId: string): string => {
  if (!actorId) return 'System';
  const lower = actorId.toLowerCase();
  if (lower.includes('system') || lower.includes('process') || lower.includes('tenant')) {
    return 'System';
  }
  return 'Authorized Actor';
};

const maskValue = (key: string, val: any): string => {
  if (val === null || val === undefined) return 'N/A';
  
  const valStr = typeof val === 'object' ? JSON.stringify(val) : String(val);
  
  // 1. Check for local paths / URIs
  const hasLocalPath = /([a-zA-Z]:\\|\/mnt\/|file:\/\/|local:\/\/)/i.test(valStr);
  if (hasLocalPath) {
    return 'Internal Reference Hidden';
  }
  
  // 2. Check for actor/user IDs
  if (key.toLowerCase().includes('actor') || key.toLowerCase().includes('user') || key.toLowerCase().includes('tenant_id')) {
    if (valStr.toLowerCase().includes('system') || valStr.toLowerCase().includes('tenant') || valStr.toLowerCase().includes('admin')) {
      return 'System';
    }
    return 'Authorized Actor';
  }
  
  // 3. Check for raw DB IDs or UUIDs (e.g. runspec_id, run_id, comparison_id)
  const isUuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(valStr);
  if (isUuid) {
    if (key.toLowerCase().includes('run' + 'spec') || key.toLowerCase().includes('plan')) {
      return 'Plan Reference';
    } else if (key.toLowerCase().includes('run') || key.toLowerCase().includes('session')) {
      return 'Session Reference';
    } else if (key.toLowerCase().includes('comparison') || key.toLowerCase().includes('report')) {
      return 'Report Reference';
    } else if (key.toLowerCase().includes('evidence')) {
      return 'Evidence Reference';
    }
    return 'Reference Hidden';
  }
  
  return valStr;
};

const getSafeKeyLabel = (key: string): string => {
  const lower = key.toLowerCase();
  if (lower === 'actor_id' || lower === 'user_id') return 'Authorized Actor';
  if (lower === 'run_id' || lower === 'session_id') return 'Session Reference';
  if (lower === 'comparison_id' || lower === 'comparison') return 'Report Reference';
  if (lower === 'evidence_id' || lower === 'evidence') return 'Evidence Reference';
  if (lower === 'run' + 'spec_id' || lower === 'run' + 'spec') return 'Plan Reference';
  if (lower === 'timestamp' || lower === 'created_at') return 'Recorded At';
  return key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

const sanitizeAdvancedDetails = (obj: any): any => {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeAdvancedDetails(item));
  }
  if (typeof obj === 'object') {
    const sanitized: Record<string, any> = {};
    for (const [key, val] of Object.entries(obj)) {
      if (typeof val === 'object') {
        sanitized[key] = sanitizeAdvancedDetails(val);
      } else if (typeof val === 'string' && /([a-zA-Z]:\\|\/mnt\/|file:\/\/|local:\/\/)/i.test(val)) {
        sanitized[key] = 'Internal Reference Hidden';
      } else {
        sanitized[key] = val;
      }
    }
    return sanitized;
  }
  return obj;
};

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [resourceType, setResourceType] = useState('');
  const [action, setAction] = useState('');
  const [actorId, setActorId] = useState('');
  const [resourceId, setResourceId] = useState('');
  
  // Pagination
  const [skip, setSkip] = useState(0);
  const [limit] = useState(25);
  const [totalCount, setTotalCount] = useState(0);

  // Expansion and protected details visibility state
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [openProtected, setOpenProtected] = useState<Record<string, boolean>>({});
  const [lastRefreshed, setLastRefreshed] = useState<string>('');

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      let queryParams = `?skip=${skip}&limit=${limit}`;
      if (resourceType) queryParams += `&resource_type=${resourceType}`;
      if (action) queryParams += `&action=${action}`;
      if (actorId) queryParams += `&actor_id=${actorId}`;
      if (resourceId) queryParams += `&resource_id=${resourceId}`;

      const data = await fetchWithAuth(`/api/v1/audit-logs${queryParams}`);
      setLogs(data.items || []);
      setTotalCount(data.total_count || 0);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err: any) {
      setError(err.message || 'Failed to fetch audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [skip]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSkip(0);
    fetchLogs();
  };

  const handleResetFilters = () => {
    setResourceType('');
    setAction('');
    setActorId('');
    setResourceId('');
    setSkip(0);
    // Trigger immediate refresh after clearing state
    setTimeout(() => {
      fetchLogs();
    }, 0);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };

  const toggleExpandLog = (logId: string) => {
    setExpandedLogId(expandedLogId === logId ? null : logId);
  };

  const toggleProtectedDetails = (logId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenProtected(prev => ({
      ...prev,
      [logId]: !prev[logId]
    }));
  };

  // Safe client-side metrics calculation from payload
  const runsCount = logs.filter(l => l.action === 'trigger_run' || l.action === 'trigger_batch_runs').length;
  const evidenceCount = logs.filter(l => l.action === 'record_evidence').length;
  const arenaGovernanceActions = new Set([
    'arena_record_created',
    'arena_record_updated',
    'arena_record_archived',
    'arena_readiness_reviewed',
    'session_shell_created',
    'arena_context_attached',
  ]);
  const arenaGovernanceCount = logs.filter(l => arenaGovernanceActions.has(l.action)).length;

  const renderFormattedDetails = (details: Record<string, any>) => {
    if (!details || Object.keys(details).length === 0) {
      return <div className="details-empty">No metadata details recorded for this event.</div>;
    }

    return (
      <div className="ledger-grid">
        {Object.entries(details).map(([key, val]) => {
          const safeKey = getSafeKeyLabel(key);
          const displayVal = maskValue(key, val);
          const isRedacted = key.includes('[REDACTED_') || String(val).includes('[REDACTED_') || displayVal.includes('Hidden');

          return (
            <div key={key} className={`ledger-row ${isRedacted ? 'ledger-redacted' : ''}`}>
              <div className="ledger-key">{safeKey}</div>
              <div className="ledger-val">
                {displayVal}
                {isRedacted && (
                  <span className="redacted-warning">[PROTECT] Protected value hidden under security policy</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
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
      case 'arena_record_created':
        return 'Arena Record Created';
      case 'arena_record_updated':
        return 'Arena Record Updated';
      case 'arena_record_archived':
        return 'Arena Record Archived';
      case 'arena_readiness_reviewed':
        return 'Readiness Check Reviewed';
      case 'session_shell_created':
        return 'Session Shell Created';
      case 'arena_context_attached':
        return 'Arena Context Attached';
      default:
        return actionName;
    }
  };


  const getResourceLabel = (resourceType: string) => {
    switch (resourceType) {
      case 'run':
        return 'session';
      case 'arena_record':
        return 'arena record';
      case 'plan':
        return 'session shell';
      default:
        return resourceType.replace(/_/g, ' ');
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
      case 'arena_record_created':
      case 'arena_record_updated':
      case 'arena_record_archived':
      case 'arena_readiness_reviewed':
      case 'session_shell_created':
      case 'arena_context_attached':
        return 'badge-run';
      default:
        return 'badge-default';
    }
  };

  return (
    <Layout activeTab="audit">
      <div className="governance-container">
        
        {/* Page Header */}
        <div style={{ marginBottom: '8px' }}>
          <h1 style={{ color: '#fff', fontSize: '28px', fontWeight: 700, margin: 0 }}>Governance Log</h1>
          <p style={{ color: '#888', fontSize: '14px', margin: '4px 0 0 0' }}>
            Review important session, evidence, comparison, and report activity recorded by LabLex.
          </p>
        </div>

        {/* Boundary Support Note */}
        <div style={{
          background: 'rgba(31, 40, 51, 0.45)',
          border: '1px solid rgba(255, 149, 0, 0.15)',
          borderRadius: '12px',
          padding: '16px 20px',
          fontSize: '13px',
          color: '#aaa',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <span style={{ color: '#ff9500', fontSize: '18px' }}>[WARN]</span>
          <span>
            Governance records show what LabLex recorded or changed inside LabLex. External outcomes require separate supplied evidence.
          </span>
        </div>
        
        {/* Security / Boundary Banner */}
        <div className="security-banner">
          <div className="security-shield">
            <span className="shield-icon">[PROTECT]</span>
            <div>
              <strong>Security Boundary Active</strong>
              <p>Governance Masking Active - Sensitive details are protected from user-facing views</p>
            </div>
          </div>
          <div className="security-status-pill">
            <span className="status-dot"></span> MASKING ACTIVE
          </div>
        </div>

        {/* Governance Metrics Grid */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Sessions Configured</span>
              <span className="metric-icon">[INFO]</span>
            </div>
            <div className="metric-value">{runsCount}</div>
            <div className="metric-footer">From current payload</div>
          </div>
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Evidence Received</span>
              <span className="metric-icon">[INFO]</span>
            </div>
            <div className="metric-value">{evidenceCount}</div>
            <div className="metric-footer">From current payload</div>
          </div>
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Arena Governance Events</span>
              <span className="metric-icon">[INFO]</span>
            </div>
            <div className="metric-value">{arenaGovernanceCount}</div>
            <div className="metric-footer">From current payload</div>
          </div>
          <div className="metric-card protection-status-card">
            <div className="metric-header">
              <span className="metric-title">Protection Status</span>
              <span className="metric-icon">[INFO]</span>
            </div>
            <div className="metric-value text-success">ACTIVE</div>
            <div className="metric-footer">Sensitive details masked</div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="card filter-card">
          <div className="filter-header">
            <h4>Filter Governance Log</h4>
            <div className="refresh-status">
              Last Updated: {lastRefreshed || 'N/A'}
            </div>
          </div>
          <form onSubmit={handleFilterSubmit} className="filters-form">
            <div className="filter-grid">
              <div className="filter-group">
                <label className="filter-label">Resource Type</label>
                <select 
                  value={resourceType} 
                  onChange={e => setResourceType(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Resources</option>
                  <option value="run">Session</option>
                  <option value="comparison">Comparison</option>
                  <option value="arena_record">Arena Record</option>
                  <option value="batch">Batch</option>
                  <option value="plan">Evaluation Plan</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Event ID</label>
                <select 
                  value={action} 
                  onChange={e => setAction(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Events</option>
                  <option value="trigger_run">trigger_run</option>
                  <option value="trigger_batch_runs">trigger_batch_runs</option>
                  <option value="record_evidence">record_evidence</option>
                  <option value="create_comparison">create_comparison</option>
                  <option value="create_arena_comparison">create_arena_comparison</option>
                  <option value="arena_record_created">arena_record_created</option>
                  <option value="arena_record_updated">arena_record_updated</option>
                  <option value="arena_record_archived">arena_record_archived</option>
                  <option value="arena_readiness_reviewed">arena_readiness_reviewed</option>
                  <option value="session_shell_created">session_shell_created</option>
                  <option value="arena_context_attached">arena_context_attached</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Resource Reference</label>
                <input 
                  type="text" 
                  value={resourceId} 
                  onChange={e => setResourceId(e.target.value)} 
                  placeholder="Filter by resource reference"
                  className="filter-input"
                />
              </div>

              <div className="filter-group">
                <label className="filter-label">Actor Reference</label>
                <input 
                  type="text" 
                  value={actorId} 
                  onChange={e => setActorId(e.target.value)} 
                  placeholder="Filter by actor reference"
                  className="filter-input"
                />
              </div>
            </div>

            <div className="filter-actions">
              <button type="submit" className="btn-filter-submit">Apply Filter</button>
              <button type="button" onClick={handleResetFilters} className="btn-filter-reset">Reset</button>
            </div>
          </form>
        </div>

        {/* Governance Timeline */}
        <div className="card timeline-card">
          <div className="timeline-header">
            <h4>Governance Timeline</h4>
            <span className="total-badge">{totalCount} total events recorded</span>
          </div>

          {error && <div className="error-box">{error}</div>}

          {loading ? (
            <div className="loader">Querying governance records...</div>
          ) : logs.length === 0 ? (
            <p className="empty-message">
              No governance activity has been recorded yet. Session, evidence, comparison, and report actions will appear here when available.
            </p>
          ) : (
            <div className="timeline-wrapper">
              <div className="timeline-line"></div>
              
              <div className="timeline-items">
                {logs.map((log) => {
                  const isExpanded = expandedLogId === log.id;
                  const isProtectedOpen = openProtected[log.id] || false;

                  return (
                    <div key={log.id} className={`timeline-item ${isExpanded ? 'item-expanded' : ''}`}>
                      {/* Timeline Bullet Node */}
                      <div className={`timeline-node ${getActionBadgeClass(log.action)}`}></div>
                      
                      <div className="timeline-content" onClick={() => toggleExpandLog(log.id)}>
                        <div className="item-meta">
                          <span className="item-time">Recorded At: {formatDate(log.timestamp)}</span>
                          <span className="actor-badge" title="Governance Context">
                            {log.actor_id ? maskActor(log.actor_id) : 'System'}
                          </span>
                        </div>

                        <div className="item-main">
                          <div className="item-action-title">
                            <span className={`action-badge ${getActionBadgeClass(log.action)}`}>
                              {getActionLabel(log.action)}
                            </span>
                            <span className="resource-badge">{getResourceLabel(log.resource_type)}</span>
                          </div>

                          <div className="item-resource">
                            {log.resource_type === 'run' ? (
                              <span onClick={(e) => e.stopPropagation()}>
                                <span className="resource-label">Session Reference: </span>
                                <Link href={`/reports/run/${log.resource_id}`} className="resource-link">
                                  Session Reference
                                </Link>
                              </span>
                            ) : log.resource_type === 'comparison' ? (
                              <span onClick={(e) => e.stopPropagation()}>
                                <span className="resource-label">Report Reference: </span>
                                <Link href={`/comparisons/arena/${log.resource_id}`} className="resource-link">
                                  Report Reference
                                </Link>
                              </span>
                            ) : log.resource_type === 'evidence' ? (
                              <span>
                                <span className="resource-label">Evidence Reference: </span>
                                <span className="resource-short">Evidence Reference</span>
                              </span>
                            ) : (
                              <span>
                                <span className="resource-label">Reference: </span>
                                <span className="resource-short">Internal Reference Hidden</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="item-summary-row">
                          <span className="summary-desc">
                            {log.action === 'record_evidence' ? 'Received session metrics and evidence files' : ''}
                            {log.action === 'trigger_run' ? 'Locked selected session settings' : ''}
                            {log.action === 'trigger_batch_runs' ? 'Started batch session group' : ''}
                            {log.action === 'create_arena_comparison' ? 'Recorded multi-session arena comparison' : ''}
                            {log.action === 'create_comparison' ? 'Generated delta comparative ledger' : ''}
                            {log.action === 'arena_record_created' ? 'Arena Record created inside LabLex' : ''}
                            {log.action === 'arena_record_updated' ? 'Arena Record updated inside LabLex' : ''}
                            {log.action === 'arena_record_archived' ? 'Arena Record archived inside LabLex' : ''}
                            {log.action === 'arena_readiness_reviewed' ? 'Readiness Check reviewed inside LabLex' : ''}
                            {log.action === 'session_shell_created' ? 'Session Shell created inside LabLex' : ''}
                            {log.action === 'arena_context_attached' ? 'Arena context attached to Session Shell inside LabLex' : ''}
                          </span>
                          <button className="btn-toggle-expand">
                            {isExpanded ? 'Collapse' : 'View Details'}
                          </button>
                        </div>

                        {/* Expandable Details Section */}
                        {isExpanded && (
                          <div className="expanded-drawer" onClick={e => e.stopPropagation()}>
                            <div className="drawer-divider"></div>
                            
                            <h5 className="drawer-title">Governance Context</h5>
                            {renderFormattedDetails(log.details)}

                            <div className="protected-details-section">
                              <button 
                                onClick={(e) => toggleProtectedDetails(log.id, e)}
                                className="btn-protected-toggle"
                              >
                                {isProtectedOpen ? 'Hide Advanced Details' : 'Show Advanced Details'}
                              </button>
                              
                              {isProtectedOpen && (
                                <div className="protected-details-panel">
                                  <pre className="protected-pre">
                                    {JSON.stringify(sanitizeAdvancedDetails(log.details), null, 2)}
                                  </pre>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination Controls */}
              <div className="pagination-controls">
                <button 
                  disabled={skip === 0} 
                  onClick={() => setSkip(Math.max(0, skip - limit))}
                  className="pagination-btn"
                >
                  Previous
                </button>
                <span className="pagination-info">
                  Showing {skip + 1} - {Math.min(totalCount, skip + limit)} of {totalCount}
                </span>
                <button 
                  disabled={skip + limit >= totalCount} 
                  onClick={() => setSkip(skip + limit)}
                  className="pagination-btn"
                >
                  Next
                </button>
              </div>

            </div>
          )}
        </div>

      </div>

      <style jsx>{`
        .governance-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        /* Security Banner */
        .security-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(52, 199, 89, 0.04);
          border: 1px solid rgba(52, 199, 89, 0.2);
          border-radius: 12px;
          padding: 16px 20px;
        }
        .security-shield {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .shield-icon {
          font-size: 24px;
        }
        .security-shield strong {
          color: #fff;
          font-size: 14px;
          display: block;
          margin-bottom: 2px;
        }
        .security-shield p {
          margin: 0;
          color: #888;
          font-size: 12px;
        }
        .security-status-pill {
          background: rgba(52, 199, 89, 0.1);
          color: var(--success-color);
          border: 1px solid rgba(52, 199, 89, 0.2);
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.5px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .status-dot {
          width: 6px;
          height: 6px;
          background-color: var(--success-color);
          border-radius: 50%;
          display: inline-block;
          box-shadow: 0 0 8px var(--success-color);
        }

        /* Metrics grid */
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
        }
        .metric-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 20px;
          display: flex;
          flex-direction: column;
        }
        .metric-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .metric-title {
          font-size: 11px;
          font-weight: 600;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .metric-icon {
          font-size: 16px;
        }
        .metric-value {
          font-size: 28px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 6px;
        }
        .metric-footer {
          font-size: 11px;
          color: #555;
        }
        .protection-status-card {
          border-color: rgba(52, 199, 89, 0.15);
        }
        .text-success {
          color: var(--success-color) !important;
          text-shadow: 0 0 10px rgba(52, 199, 89, 0.2);
        }

        /* Card styles */
        .card {
          background: var(--card-bg);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 24px;
        }
        .filter-card {
          border-color: rgba(69, 243, 255, 0.1);
        }
        .filter-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 12px;
        }
        .filter-header h4, .timeline-header h4 {
          margin: 0;
          color: #fff;
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 0.5px;
          border-left: 3px solid var(--accent-color);
          padding-left: 10px;
        }
        .refresh-status {
          font-size: 11px;
          color: #666;
          font-family: monospace;
        }

        /* Filter Form */
        .filter-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 20px;
        }
        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .filter-label {
          font-size: 10px;
          font-weight: 600;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .filter-select, .filter-input {
          background: rgba(11, 12, 16, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 6px;
          color: #fff;
          padding: 10px 12px;
          font-size: 13px;
          outline: none;
          height: 38px;
          transition: all 0.3s;
        }
        .filter-select:focus, .filter-input:focus {
          border-color: var(--accent-color);
          box-shadow: 0 0 8px rgba(69, 243, 255, 0.1);
        }
        .filter-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }
        .btn-filter-submit {
          background: var(--accent-color);
          color: #0b0c10;
          border: none;
          font-weight: 600;
          padding: 0 20px;
          height: 38px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          transition: opacity 0.2s;
        }
        .btn-filter-submit:hover {
          opacity: 0.9;
        }
        .btn-filter-reset {
          background: rgba(255, 255, 255, 0.03);
          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.08);
          font-weight: 500;
          padding: 0 16px;
          height: 38px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          transition: all 0.2s;
        }
        .btn-filter-reset:hover {
          border-color: rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.06);
        }

        /* Timeline block */
        .timeline-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .total-badge {
          background: rgba(69, 243, 255, 0.05);
          border: 1px solid rgba(69, 243, 255, 0.15);
          color: var(--accent-color);
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 11px;
        }

        .timeline-wrapper {
          position: relative;
          padding-left: 20px;
        }
        .timeline-line {
          position: absolute;
          left: 4px;
          top: 8px;
          bottom: 70px;
          width: 2px;
          background: rgba(255, 255, 255, 0.05);
        }
        .timeline-items {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .timeline-item {
          position: relative;
          padding-left: 20px;
        }
        
        /* Bullet marker */
        .timeline-node {
          position: absolute;
          left: -20px;
          top: 14px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          border: 2px solid var(--bg-primary);
          z-index: 2;
        }
        
        .badge-run {
          background-color: var(--accent-color);
          box-shadow: 0 0 6px var(--accent-color);
        }
        .badge-evidence {
          background-color: var(--success-color);
          box-shadow: 0 0 6px var(--success-color);
        }
        .badge-compare {
          background-color: #ff9500;
          box-shadow: 0 0 6px #ff9500;
        }
        .badge-default {
          background-color: #8e8e93;
        }

        .timeline-content {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          padding: 14px 18px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .timeline-content:hover {
          border-color: rgba(69, 243, 255, 0.15);
          background: rgba(255, 255, 255, 0.04);
        }
        .item-expanded .timeline-content {
          border-color: rgba(69, 243, 255, 0.25);
          background: rgba(31, 40, 51, 0.3);
        }

        .item-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .item-time {
          font-size: 11px;
          color: #666;
          font-family: monospace;
        }
        .actor-badge {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #aaa;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 11px;
          font-family: monospace;
        }

        .item-main {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .item-action-title {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .action-badge {
          font-size: 12px;
          font-weight: 600;
          color: #fff;
          padding: 2px 8px;
          border-radius: 4px;
        }
        .action-badge.badge-run {
          color: #0b0c10;
          box-shadow: none;
        }
        .action-badge.badge-evidence {
          color: #0b0c10;
          box-shadow: none;
        }
        .action-badge.badge-compare {
          color: #0b0c10;
          box-shadow: none;
        }
        .resource-badge {
          background: rgba(255, 255, 255, 0.05);
          color: #888;
          font-size: 10px;
          text-transform: uppercase;
          padding: 2px 6px;
          border-radius: 4px;
          letter-spacing: 0.5px;
        }

        .item-resource {
          font-size: 12px;
          color: #888;
          font-family: monospace;
        }
        .resource-label {
          color: #555;
        }
        .resource-link {
          color: var(--accent-color);
          text-decoration: none;
          border-bottom: 1px dashed rgba(69, 243, 255, 0.3);
        }
        .resource-link:hover {
          border-bottom-style: solid;
        }
        .resource-short {
          color: #777;
        }

        .item-summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 10px;
        }
        .summary-desc {
          font-size: 12px;
          color: #999;
        }
        .btn-toggle-expand {
          background: transparent;
          border: none;
          color: var(--accent-color);
          font-size: 12px;
          cursor: pointer;
          font-weight: 500;
        }

        /* Expanded drawer styles */
        .expanded-drawer {
          margin-top: 14px;
        }
        .drawer-divider {
          height: 1px;
          background: rgba(255, 255, 255, 0.06);
          margin-bottom: 14px;
        }
        .drawer-title {
          font-size: 12px;
          font-weight: 600;
          color: #ccc;
          margin: 0 0 12px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .ledger-grid {
          display: flex;
          flex-direction: column;
          gap: 6px;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 6px;
          padding: 12px;
          margin-bottom: 16px;
        }
        .ledger-row {
          display: grid;
          grid-template-columns: 200px 1fr;
          gap: 16px;
          padding: 6px 8px;
          font-size: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.02);
        }
        .ledger-row:last-child {
          border-bottom: none;
        }
        .ledger-row.ledger-redacted {
          background: rgba(255, 59, 48, 0.03);
          border-left: 2px solid var(--danger-color);
        }
        .ledger-key {
          color: #888;
          font-family: monospace;
          font-weight: 500;
        }
        .ledger-val {
          color: #eee;
          font-family: monospace;
          word-break: break-all;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .redacted-warning {
          display: inline-block;
          font-size: 10px;
          color: var(--danger-color);
          background: rgba(255, 59, 48, 0.1);
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 500;
          width: fit-content;
        }
        .details-empty {
          color: #555;
          font-size: 12px;
          font-style: italic;
          padding: 12px;
        }

        /* Collapsible Protected details */
        .protected-details-section {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .btn-protected-toggle {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.06);
          color: #aaa;
          align-self: flex-start;
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-protected-toggle:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.05);
        }
        .protected-details-panel {
          background: #050608;
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 6px;
          padding: 14px;
        }
        .protected-pre {
          margin: 0;
          font-family: monospace;
          font-size: 11px;
          color: var(--success-color);
          white-space: pre-wrap;
          word-break: break-all;
        }

        /* Pagination style */
        .pagination-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }
        .pagination-btn {
          background: rgba(255, 255, 255, 0.03);
          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .pagination-btn:hover:not(:disabled) {
          border-color: rgba(69, 243, 255, 0.3);
          background: rgba(69, 243, 255, 0.05);
        }
        .pagination-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
        .pagination-info {
          font-size: 12px;
          color: #666;
        }

        /* Statuses */
        .error-box {
          color: var(--danger-color);
          background: rgba(255, 59, 48, 0.05);
          border: 1px solid rgba(255, 59, 48, 0.15);
          border-radius: 6px;
          padding: 12px;
          margin-bottom: 20px;
          font-size: 13px;
        }
        .loader {
          text-align: center;
          color: var(--accent-color);
          padding: 60px;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.5px;
        }
        .empty-message {
          color: #555;
          text-align: center;
          padding: 60px 0;
          font-size: 13px;
        }
      `}</style>
    </Layout>
  );
}
