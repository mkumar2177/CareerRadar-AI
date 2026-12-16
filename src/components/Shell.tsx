import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity, Bell, BriefcaseBusiness, CalendarDays, ChartNoAxesCombined, ChevronLeft,
  Compass, GraduationCap, LayoutDashboard, LogOut, Menu, Search, Settings, Sparkles,
  Bookmark, UserRound, X,
} from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { useAuth } from '../AuthContext';

const navigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Discover', to: '/discover', icon: Search },
  { label: 'Recommended', to: '/recommended', icon: Sparkles },
  { label: 'Internships', to: '/internships', icon: GraduationCap },
  { label: 'Full-Time Jobs', to: '/jobs', icon: BriefcaseBusiness },
  { label: 'Government', to: '/government', icon: Activity },
  { label: 'Research', to: '/research', icon: Compass },
  { label: 'Saved', to: '/saved', icon: Bookmark },
  { label: 'Applications', to: '/applications', icon: BriefcaseBusiness },
  { label: 'Deadline Calendar', to: '/calendar', icon: CalendarDays },
  { label: 'AI Assistant', to: '/assistant', icon: Sparkles },
  { label: 'Analytics', to: '/analytics', icon: ChartNoAxesCombined },
];

export default function Shell() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { session } = useAuth();
  const navigate = useNavigate();

  async function logout() {
    const { error } = await getSupabase().auth.signOut();
    if (error) return window.alert(`Could not sign out: ${error.message}`);
    navigate('/login');
  }

  return (
    <div className="app-shell">
      {open && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''} ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="brand-row">
          <span className="brand-mark">CR</span>
          {!collapsed && <span className="brand-name">CareerRadar<span>AI</span></span>}
          <button className="icon-button mobile-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="side-nav">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} title={collapsed ? label : undefined} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="nav-section-label">ACCOUNT</div>
        <nav className="side-nav">
          <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><UserRound size={18} /><span>My Profile</span></NavLink>
          <NavLink to="/notifications" className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Bell size={18} /><span>Notifications</span></NavLink>
          <NavLink to="/sources" className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Settings size={18} /><span>Sources</span></NavLink>
          <NavLink to="/health" className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Activity size={18} /><span>System Health</span></NavLink>
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-link collapse-button" onClick={() => setCollapsed(value => !value)}>
            <ChevronLeft size={18} /><span>{collapsed ? 'Expand menu' : 'Collapse menu'}</span>
          </button>
          <div className="account-card">
            <span className="avatar">{(session?.user.email?.[0] ?? 'U').toUpperCase()}</span>
            {!collapsed && <span className="account-email" title={session?.user.email}>{session?.user.email}</span>}
            <button className="icon-button" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>
      <main className="main-panel">
        <header className="mobile-header">
          <button className="icon-button" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <span className="brand-name">CareerRadar<span>AI</span></span>
          <button className="icon-button" onClick={() => navigate('/notifications')} aria-label="Notifications"><Bell size={19} /></button>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
