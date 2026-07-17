import React from 'react';

interface PortalLayoutProps {
  title: string;
  subtitle: string;
  userRole: 'student' | 'admin';
  userName: string;
  userId: string;
  currentTab: string;
  onTabChange: (tab: string) => void;
  children: React.ReactNode;
}

export default function PortalLayout({ title, subtitle, userRole, userName, userId, currentTab, onTabChange, children }: PortalLayoutProps) {
  const tabs = userRole === 'admin' 
    ? [
        { id: 'dashboard', label: '📊 Dashboard' },
        { id: 'courses', label: '📚 Courses' },
        { id: 'questions', label: '❓ Questions' },
        { id: 'exams', label: '📅 Exams' },
        { id: 'results', label: '📈 Results' }
      ]
    : [
        { id: 'dashboard', label: '💻 Dashboard' },
        { id: 'results', label: '🏅 My Results' }
      ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0f172a', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Sidebar Navigation */}
      <aside style={{ width: '260px', backgroundColor: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', padding: '20px' }}>
        <div style={{ paddingBottom: '20px', borderBottom: '1px solid #334155', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '22px', color: '#38bdf8', fontWeight: 'bold' }}>E-Exam System</h2>
          <span style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>{userRole} Portal</span>
        </div>
        
        {/* User Badge Info */}
        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '8px', marginBottom: '25px', border: '1px solid #334155' }}>
          <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#fff' }}>{userName}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px', fontFamily: 'monospace' }}>{userId}</div>
        </div>

        {/* Dynamic Navigation Tabs */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          {tabs.map(tab => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                style={{
                  width: '100%', textAlign: 'left', padding: '12px 16px', borderRadius: '8px', border: 'none',
                  backgroundColor: isActive ? '#2563eb' : 'transparent', color: isActive ? '#fff' : '#94a3b8',
                  fontSize: '14px', fontWeight: isActive ? '600' : 'normal', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <button onClick={() => window.location.reload()} style={{ width: '100%', padding: '10px', borderRadius: '8px', backgroundColor: '#334155', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '14px' }}>
          🚪 Log Out
        </button>
      </aside>

      {/* Main Panel Area */}
      <main style={{ flexGrow: 1, padding: '40px' }}>
        <header style={{ marginBottom: '30px' }}>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#fff' }}>{title}</h1>
          <p style={{ margin: '5px 0 0 0', color: '#94a3b8', fontSize: '14px' }}>{subtitle}</p>
        </header>
        <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '30px' }}>
          {children}
        </div>
      </main>
    </div>
  );
}