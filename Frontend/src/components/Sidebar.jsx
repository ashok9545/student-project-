import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen,
  Briefcase,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Sparkles,
  UserCheck,
  Users
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'trainer', 'student'] },
  { to: '/profile', label: 'Profile', icon: UserCheck, roles: ['admin', 'trainer', 'student'] },
  { to: '/courses', label: 'Courses', icon: BookOpen, roles: ['admin', 'trainer', 'student'] },
  { to: '/assignments', label: 'Assignments', icon: ClipboardCheck, roles: ['admin', 'trainer', 'student'] },
  { to: '/jobs', label: 'Jobs', icon: Briefcase, roles: ['admin', 'student'] },
  { to: '/people', label: 'People', icon: Users, roles: ['admin'] }
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout, mode } = useAuth();

  if (!user) return null;

  const availableNav = navItems.filter((item) => item.roles.includes(user.role));

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <div className="logo-tile">
          <GraduationCap size={24} />
        </div>
        <div>
          <strong>SmartLearn</strong>
          <span>Placement Suite</span>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {availableNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={onClose}
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="mode-pill">
          <Sparkles size={15} />
          {mode === 'live' ? 'Live API' : 'Demo mode'}
        </div>
        <button className="ghost-button" type="button" onClick={logout} title="Logout">
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  );
}
