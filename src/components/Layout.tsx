import { useState } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Users, BarChart2, TrendingUp, Layers,
  Search, Image, Video, BookOpen, FileText, Bell, Settings,
  ChevronDown, ChevronRight, ChevronLeft, ChevronRight as ChevronRightIcon,
  UserCircle, Briefcase, Map, Calendar, PieChart,
  Link, Target, UserCheck, ClipboardList
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

interface NavGroup {
  label: string;
  icon: React.ReactNode;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Analytics',
    icon: <BarChart2 size={14} />,
    items: [
      { label: 'Campaigns', path: '/analytics/campaigns', icon: <TrendingUp size={15} /> },
      { label: 'Ad Sets', path: '/analytics/adsets', icon: <Layers size={15} /> },
      { label: 'Creatives', path: '/analytics/creatives', icon: <Image size={15} /> },
      { label: 'Lead Tracking', path: '/analytics/leads', icon: <Target size={15} /> },
    ]
  },
  {
    label: 'Research',
    icon: <Search size={14} />,
    items: [
      { label: 'Competitor Intel', path: '/research/competitors', icon: <Briefcase size={15} /> },
      { label: 'Service Areas', path: '/research/service-areas', icon: <Map size={15} /> },
      { label: 'Seasonal Trends', path: '/research/seasonal', icon: <Calendar size={15} /> },
    ]
  },
  {
    label: 'Creative Studio',
    icon: <Image size={14} />,
    items: [
      { label: 'Image Creator', path: '/studio/images', icon: <Image size={15} /> },
      { label: 'Video Creator', path: '/studio/video', icon: <Video size={15} /> },
      { label: 'Asset Library', path: '/studio/library', icon: <BookOpen size={15} /> },
      { label: 'Templates', path: '/studio/templates', icon: <FileText size={15} /> },
    ]
  },
  {
    label: 'Settings',
    icon: <Settings size={14} />,
    items: [
      { label: 'Integrations', path: '/settings/integrations', icon: <Link size={15} /> },
      { label: 'Benchmarks', path: '/settings/benchmarks', icon: <PieChart size={15} /> },
      { label: 'User Management', path: '/settings/users', icon: <UserCheck size={15} /> },
    ]
  }
];

function AdForgeLogo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="#F0C040" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#logoGrad)" />
      <path d="M16 6L8 26H12.5L14 22H18L19.5 26H24L16 6ZM15 19L16 13L17 19H15Z" fill="#000" fillRule="evenodd" />
      <path d="M10 26L12 21H20L22 26" stroke="#000" strokeWidth="0.5" strokeOpacity="0.3" />
    </svg>
  );
}

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['Analytics', 'Research', 'Creative Studio']);
  const location = useLocation();

  const toggleGroup = (label: string) => {
    setExpandedGroups(prev =>
      prev.includes(label) ? prev.filter(g => g !== label) : [...prev, label]
    );
  };

  const isGroupActive = (group: NavGroup) =>
    group.items.some(item => location.pathname.startsWith(item.path));

  return (
    <div className="flex h-screen bg-black overflow-hidden">
      {/* Sidebar */}
      <aside
        className="sidebar-bg flex flex-col h-full transition-all duration-300"
        style={{
          width: collapsed ? '68px' : '248px',
          minWidth: collapsed ? '68px' : '248px',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Logo */}
        <div className="sidebar-logo flex items-center px-4 py-5" style={{ minHeight: '68px' }}>
          <div className="flex items-center gap-3">
            <AdForgeLogo size={collapsed ? 30 : 28} />
            {!collapsed && (
              <div className="flex flex-col">
                <span
                  className="font-bold text-base tracking-[0.2em] gold-glow-text"
                  style={{ color: '#D4AF37' }}
                >
                  ADFORGE
                </span>
                <span className="text-[9px] tracking-[0.15em] uppercase" style={{ color: '#666' }}>
                  Intelligence
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2.5">
          {/* Dashboard */}
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all duration-200 ${
                isActive ? 'nav-item-active' : 'nav-item-hover text-gray-500'
              }`
            }
          >
            <LayoutDashboard size={16} />
            {!collapsed && <span className="text-sm">Dashboard</span>}
          </NavLink>

          {/* Clients */}
          <NavLink
            to="/clients"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all duration-200 ${
                isActive ? 'nav-item-active' : 'nav-item-hover text-gray-500'
              }`
            }
          >
            <Users size={16} />
            {!collapsed && <span className="text-sm">Client Accounts</span>}
          </NavLink>

          {/* Alerts */}
          <NavLink
            to="/alerts"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all duration-200 ${
                isActive ? 'nav-item-active' : 'nav-item-hover text-gray-500'
              }`
            }
          >
            <div className="relative">
              <Bell size={16} />
              <span
                className="absolute -top-1.5 -right-1.5 flex items-center justify-center rounded-full text-white font-bold"
                style={{ backgroundColor: '#EF4444', width: '14px', height: '14px', fontSize: '8px', boxShadow: '0 0 6px rgba(239,68,68,0.4)' }}
              >3</span>
            </div>
            {!collapsed && (
              <span className="text-sm flex items-center gap-2">
                Alerts
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md" style={{ backgroundColor: 'rgba(239,68,68,0.15)', color: '#EF4444' }}>3</span>
              </span>
            )}
          </NavLink>

          {/* Reports */}
          <NavLink
            to="/reports"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all duration-200 ${
                isActive ? 'nav-item-active' : 'nav-item-hover text-gray-500'
              }`
            }
          >
            <ClipboardList size={16} />
            {!collapsed && <span className="text-sm">Reports</span>}
          </NavLink>

          {/* Divider */}
          <div className="my-3 mx-3 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)' }} />

          {/* Grouped Navigation */}
          {navGroups.map(group => (
            <div key={group.label} className="mt-1">
              {!collapsed && (
                <button
                  onClick={() => toggleGroup(group.label)}
                  className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] rounded-lg transition-colors hover:bg-white/[0.02]"
                  style={{ color: isGroupActive(group) ? '#D4AF37' : '#555' }}
                >
                  <span className="flex items-center gap-2">
                    {group.icon}
                    {group.label}
                  </span>
                  {expandedGroups.includes(group.label) ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                </button>
              )}

              {(collapsed || expandedGroups.includes(group.label)) && (
                <div className={collapsed ? '' : 'mt-0.5 ml-1'}>
                  {group.items.map(item => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-xl mb-0.5 transition-all duration-200 ${
                          isActive ? 'nav-item-active' : 'nav-item-hover text-gray-500'
                        }`
                      }
                      title={collapsed ? item.label : undefined}
                    >
                      {item.icon}
                      {!collapsed && <span className="text-[13px]">{item.label}</span>}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          {!collapsed && (
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl mb-2"
              style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.06), rgba(17,17,17,0.8))' }}>
              <div
                className="rounded-full flex items-center justify-center text-xs font-bold text-black"
                style={{ background: 'linear-gradient(135deg, #D4AF37, #B8860B)', width: '34px', height: '34px', minWidth: '34px' }}
              >
                JD
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-white truncate">John Davis</div>
                <div className="text-[11px] truncate" style={{ color: '#666' }}>Admin</div>
              </div>
              <UserCircle size={15} style={{ color: '#555', minWidth: '15px' }} />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center p-2 rounded-xl transition-all duration-200 hover:bg-white/[0.04]"
            style={{ color: '#555' }}
          >
            {collapsed ? <ChevronRightIcon size={15} /> : <ChevronLeft size={15} />}
            {!collapsed && <span className="text-xs ml-2">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto" style={{ backgroundColor: '#060606' }}>
        <Outlet />
      </main>
    </div>
  );
}
