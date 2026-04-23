import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Upload, History, MessageSquare, LogOut, Activity } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  return (
    <nav className="navbar glass-card" style={{ 
      width: '280px', 
      height: 'calc(100vh - 4rem)', 
      margin: '2rem',
      display: 'flex',
      flexDirection: 'column',
      padding: '2rem 1.5rem'
    }}>
      <div className="logo" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.75rem', 
        marginBottom: '3rem',
        paddingLeft: '0.5rem'
      }}>
        <Activity size={32} color="var(--primary)" />
        <span style={{ fontSize: '1.5rem', fontWeight: '700', color: 'white' }}>TB Guard AI</span>
      </div>

      <div className="nav-links" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        <NavItem to="/dashboard" icon={<LayoutDashboard size={20} />} label="Dashboard" />
        <NavItem to="/upload" icon={<Upload size={20} />} label="Detect TB" />
        <NavItem to="/history" icon={<History size={20} />} label="History" />
        <NavItem to="/assistant" icon={<MessageSquare size={20} />} label="AI Assistant" />
      </div>

      <button className="btn btn-outline" onClick={handleLogout} style={{ width: '100%', justifyContent: 'flex-start' }}>
        <LogOut size={20} />
        Logout
      </button>
    </nav>
  );
};

const NavItem = ({ to, icon, label }) => (
  <NavLink 
    to={to} 
    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
    style={({ isActive }) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      padding: '0.875rem 1rem',
      borderRadius: '0.75rem',
      color: isActive ? '#white' : 'var(--text-muted)',
      background: isActive ? 'var(--primary)' : 'transparent',
      textDecoration: 'none',
      transition: 'all 0.3s ease',
      fontWeight: isActive ? '500' : '400'
    })}
  >
    {icon}
    {label}
  </NavLink>
);

export default Navbar;
