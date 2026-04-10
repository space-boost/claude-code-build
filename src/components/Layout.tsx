import { useState } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import {
  Zap, LayoutDashboard, Users, BarChart2, TrendingUp, Layers,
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
    icon: <BarChart2 size={16} />,
    items: [
      { label: 'Campaigns', path: '/analytics/campaigns', icon: <TrendingUp size={15} /> },
      { label: 'Ad Sets', path: '/analytics/adsets', icon: <Layers size={15} /> },
      { label: 'Creatives', path: '/analytics/creatives', icon: <Image size={15} /> },
      { label: 'Lead Tracking', path: '/analytics/leads', icon: <Target size={15} /> },
    ]
  },
  {
    label: 'Research',
    icon: <Search size={16} />,
    items: [
      { label: 'Competitor Intel', path: '/research/competitors', icon: <Briefcase size={15} /> },
      { label: 'Service Areas', path: '/research/service-areas', icon: <Map size={15} /> },
      { label: 'Seasonal Trends', path: '/research/seasonal', icon: <Calendar size={15} /> },
    ]
  },
  {
    label: 'Creative Studio',
    icon: <Image size={16} />,
    items: [
      { label: 'Image Creator', path: '/studio/images', icon: <Image size={15} /> },
      { label: 'Video Creator', path: '/studio/video', icon: <Video size={15} /> },
      { label: 'Asset Library', path: '/studio/library', icon: <BookOpen size={15} /> },
      { label: 'Templates', path: '/studio/templates', icon: <FileText size={15} /> },
    ]
  },
  {
    label: 'Settings',
    icon: <Settings size={16} />,
    items: [
      { label: 'Integrations', path: '/settings/integrations', icon: <Link size={15} /> },
      { label: 'Benchmarks', path: '/settings/benchmarks', icon: <PieChart size={15} /> },
      { label: 'User Management', path: '/settings/users', icon: <UserCheck size={15} /> },
    ]
  }
];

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
        className="flex flex-col h-full transition-all duration-300 border-r"
        style={{
          width: collapsed ? '64px' : '240px',
          minWidth: collapsed ? '64px' : '240px',
          backgroundColor: '#000000',
          borderColor: '#1A1A1A'
        }}
      >
        {/* Logo */}
        <div className="flex items-center px-4 py-4 border-b" style={{ borderColor: '#1A1A1A', minHeight: '64px' }}>
          <div className="flex items-center gap-2">
            <div
              className="flex items-center justify-center rounded"
              style={{ backgroundColor: '#D4AF37', width: '32px', height: '32px', minWidth: '32px' }}
            >
              <Zap size={18} fill="#000" color="#000" />
            </div>
            {!collapsed && (
              <span className="font-bold text-lg tracking-widest" style={{ color: '#D4AF37' }}>
                ADFORGE
              </span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {/* Dashboard */}
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md mb-1 transition-all duration-150 ${
                isActive
                  ? 'text-black font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-zinc-900'
              }`
            }
            style={({ isActive }) => isActive ? { backgroundColor: '#D4AF37', color: '#000' } : {}}
          >
            <LayoutDashboard size={16} />
            {!collapsed && <span className="text-sm">Dashboard</span>}
          </NavLink>

          {/* Clients */}
          <NavLink
            to="/clients"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md mb-1 transition-all duration-150 ${
                isActive
                  ? 'text-black font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-zinc-900'
              }`
            }
            style={({ isActive }) => isActive ? { backgroundColor: '#D4AF37', color: '#000' } : {}}
          >
            <Users size={16} />
            {!collapsed && <span className="text-sm">Client Accounts</span>}
          </NavLink>

          {/* Alerts */}
          <NavLink
            to="/alerts"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md mb-1 transition-all duration-150 ${
                isActive
                  ? 'text-black font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-zinc-900'
              }`
            }
            style={({ isActive }) => isActive ? { backgroundColor: '#D4AF37', color: '#000' } : {}}
          >
            <div className="relative">
              <Bell size={16} />
              <span
                className="absolute -top-1 -right-1 flex items-center justify-center rounded-full text-white font-bold"
                style={{ backgroundColor: '#EF4444', width: '13px', height: '13px', fontSize: '8px' }}
              >3</span>
            </div>
            {!collapsed && (
              <span className="text-sm flex items-center gap-2">
                Alerts
                <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">3</span>
              </span>
            )}
          </NavLink>

          {/* Reports */}
          <NavLink
            to="/reports"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md mb-1 transition-all duration-150 ${
                isActive
                  ? 'text-black font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-zinc-900'
              }`
            }
            style={({ isActive }) => isActive ? { backgroundColor: '#D4AF37', color: '#000' } : {}}
          >
            <ClipboardList size={16} />
            {!collapsed && <span className="text-sm">Reports</span>}
          </NavLink>

          {/* Grouped Navigation */}
          {navGroups.map(group => (
            <div key={group.label} className="mt-2">
              {!collapsed && (
                <button
                  onClick={() => toggleGroup(group.label)}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded transition-colors"
                  style={{ color: isGroupActive(group) ? '#D4AF37' : '#737373' }}
                >
                  <span className="flex items-center gap-2">
                    {group.icon}
                    {group.label}
                  </span>
                  {expandedGroups.includes(group.label) ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </button>
              )}

              {(collapsed || expandedGroups.includes(group.label)) && (
                <div className={collapsed ? '' : 'mt-1'}>
                  {group.items.map(item => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-md mb-0.5 transition-all duration-150 ${
                          isActive
                            ? 'text-black font-semibold'
                            : 'text-gray-400 hover:text-white hover:bg-zinc-900'
                        }`
                      }
                      style={({ isActive }) => isActive ? { backgroundColor: '#D4AF37', color: '#000' } : {}}
                      title={collapsed ? item.label : undefined}
                    >
                      {item.icon}
                      {!collapsed && <span className="text-sm">{item.label}</span>}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="border-t p-3" style={{ borderColor: '#1A1A1A' }}>
          {!collapsed && (
            <div className="flex items-center gap-3 px-2 py-2 rounded-lg mb-2" style={{ backgroundColor: '#111111' }}>
              <div
                className="rounded-full flex items-center justify-center text-xs font-bold text-black"
                style={{ backgroundColor: '#D4AF37', width: '32px', height: '32px', minWidth: '32px' }}
              >
                JD
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white truncate">John Davis</div>
                <div className="text-xs truncate" style={{ color: '#737373' }}>Admin</div>
              </div>
              <UserCircle size={16} style={{ color: '#737373', minWidth: '16px' }} />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center p-2 rounded-md transition-colors hover:bg-zinc-900"
            style={{ color: '#737373' }}
          >
            {collapsed ? <ChevronRightIcon size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && <span className="text-xs ml-2">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto" style={{ backgroundColor: '#0A0A0A' }}>
        <Outlet />
      </main>
    </div>
  );
}
