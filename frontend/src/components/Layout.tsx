import { useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { getAuthToken, logoutUser } from '../services/api';

interface LayoutProps {
  children: ReactNode;
  activeTab: 'dashboard' | 'registry' | 'mission-control' | 'expedition' | 'create-run' | 'runs' | 'evidence' | 'reports' | 'compare' | 'audit';
  showTenantBadge?: boolean;
}

export default function Layout({ children, activeTab, showTenantBadge = true }: LayoutProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  void showTenantBadge;

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.push('/login');
    } else {
      setRole(localStorage.getItem('lablex_role'));
      setLoading(false);
    }
  }, [router]);

  const handleLogout = () => {
    logoutUser();
    router.push('/login');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#0b0c10', color: '#c5c6c7' }}>
        Loading LabLex...
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="sidebar-logo">LABLEX</div>
        
        <ul className="nav-menu">
          <li className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}>
            <Link href="/">Dashboard</Link>
          </li>
          <li className={`nav-item ${activeTab === 'mission-control' ? 'active' : ''}`}>
            <Link href="/mission-control">Review Console</Link>
          </li>
          <li className={`nav-item ${activeTab === 'create-run' ? 'active' : ''}`}>
            <Link href="/runs/create">Create Session Shell</Link>
          </li>
          <li className={`nav-item ${activeTab === 'runs' ? 'active' : ''}`}>
            <Link href="/runs">Session History</Link>
          </li>
          <li className={`nav-item ${activeTab === 'evidence' ? 'active' : ''}`}>
            <Link href="/evidence">Evidence Records</Link>
          </li>
          <li className={`nav-item ${activeTab === 'compare' ? 'active' : ''}`}>
            <Link href="/comparisons/arena">Compare</Link>
          </li>
          <li className={`nav-item ${activeTab === 'audit' ? 'active' : ''}`}>
            <Link href="/audit">Governance Log</Link>
          </li>
          <li className={`nav-item ${activeTab === 'registry' ? 'active' : ''}`}>
            <Link href="/registry">Arenas & Models</Link>
          </li>
        </ul>
        
        <div className="user-profile">
          <div className="user-name">System Administrator</div>
          <div className="user-role">{role ? role.toUpperCase() : 'USER'}</div>
          <button className="btn-logout" onClick={handleLogout}>Log Out</button>
        </div>
      </aside>

      <main className="main-content">
        <div className="header-section">
          <h2 className="page-title">
            {activeTab === 'dashboard' && 'AI Evaluation Control Plane'}
            {activeTab === 'registry' && 'Arenas & Models'}
            {activeTab === 'mission-control' && 'Review Console'}
            {activeTab === 'expedition' && 'Start Expedition'}
            {activeTab === 'create-run' && 'Create Session Shell'}
            {activeTab === 'runs' && 'Session History'}
            {activeTab === 'evidence' && 'Evidence Records'}
            {activeTab === 'reports' && 'Evaluation Report'}
            {activeTab === 'compare' && 'Arena Comparison'}
            {activeTab === 'audit' && 'Governance Log'}
          </h2>
        </div>
        
        {children}
      </main>
      
      <style jsx global>{`
        .nav-item a {
          color: inherit;
          text-decoration: none;
          display: block;
          width: 100%;
          height: 100%;
        }
      `}</style>
    </div>
  );
}
