import { useState } from 'react';
import { UserPlus, Edit2, Trash2, Mail, Shield } from 'lucide-react';

type Role = 'Admin' | 'Media Buyer' | 'Viewer';

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  lastActive: string;
  initials: string;
  avatarColor: string;
  status: 'Active' | 'Pending';
}

const initialUsers: User[] = [
  { id: 'u1', name: 'John Davis', email: 'john@adforge.io', role: 'Admin', lastActive: '2 min ago', initials: 'JD', avatarColor: '#D4AF37', status: 'Active' },
  { id: 'u2', name: 'Sarah Chen', email: 'sarah@adforge.io', role: 'Media Buyer', lastActive: '1 hour ago', initials: 'SC', avatarColor: '#3B82F6', status: 'Active' },
  { id: 'u3', name: 'Marcus Rivera', email: 'marcus@adforge.io', role: 'Media Buyer', lastActive: '3 hours ago', initials: 'MR', avatarColor: '#22C55E', status: 'Active' },
  { id: 'u4', name: 'Emma Thompson', email: 'emma@adforge.io', role: 'Viewer', lastActive: '1 day ago', initials: 'ET', avatarColor: '#A855F7', status: 'Active' },
  { id: 'u5', name: 'Tyler Scott', email: 'tyler@client.com', role: 'Viewer', lastActive: '3 days ago', initials: 'TS', avatarColor: '#F97316', status: 'Active' },
  { id: 'u6', name: 'Pending Invite', email: 'newuser@client.com', role: 'Media Buyer', lastActive: 'Never', initials: '?', avatarColor: '#4B5563', status: 'Pending' },
];

const roleConfig: Record<Role, { bg: string; color: string; icon: React.ReactNode }> = {
  Admin: { bg: '#1A1507', color: '#D4AF37', icon: <Shield size={12} /> },
  'Media Buyer': { bg: '#052E16', color: '#22C55E', icon: <Shield size={12} /> },
  Viewer: { bg: '#1C1C1C', color: '#A3A3A3', icon: <Shield size={12} /> },
};

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('Media Buyer');

  const handleInvite = () => {
    if (!inviteEmail) return;
    const newUser: User = {
      id: `u${Date.now()}`,
      name: inviteEmail.split('@')[0],
      email: inviteEmail,
      role: inviteRole,
      lastActive: 'Never',
      initials: inviteEmail.substring(0, 2).toUpperCase(),
      avatarColor: '#4B5563',
      status: 'Pending'
    };
    setUsers(prev => [...prev, newUser]);
    setInviteEmail('');
    setShowInvite(false);
  };

  const updateRole = (id: string, role: Role) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
  };

  const removeUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">User Management</h1>
          <p className="text-sm mt-1" style={{ color: '#737373' }}>{users.filter(u => u.status === 'Active').length} active users · {users.filter(u => u.status === 'Pending').length} pending</p>
        </div>
        <button
          onClick={() => setShowInvite(!showInvite)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
          style={{ backgroundColor: '#D4AF37', color: '#000' }}
        >
          <UserPlus size={15} /> Invite User
        </button>
      </div>

      {/* Role Legend */}
      <div className="flex gap-4 mb-6">
        {(Object.keys(roleConfig) as Role[]).map(role => (
          <div key={role} className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full font-semibold"
              style={{ backgroundColor: roleConfig[role].bg, color: roleConfig[role].color }}>
              {roleConfig[role].icon} {role}
            </span>
          </div>
        ))}
      </div>

      {/* Invite Form */}
      {showInvite && (
        <div className="rounded-xl p-5 mb-6" style={{ backgroundColor: '#111111', border: '1px solid #D4AF37' }}>
          <h3 className="text-base font-semibold text-white mb-4">Invite New User</h3>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#737373' }} />
              <input
                type="email"
                placeholder="Email address"
                value={inviteEmail}
                onChange={e => setInviteEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm"
                style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }}
              />
            </div>
            <select
              value={inviteRole}
              onChange={e => setInviteRole(e.target.value as Role)}
              className="px-4 py-2.5 rounded-lg text-sm"
              style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }}
            >
              {(Object.keys(roleConfig) as Role[]).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <button
              onClick={handleInvite}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
              style={{ backgroundColor: '#D4AF37', color: '#000' }}
            >
              Send Invite
            </button>
          </div>
        </div>
      )}

      {/* User Table */}
      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
              {['User', 'Email', 'Role', 'Status', 'Last Active', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((user, i) => (
              <tr key={user.id}
                style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A', opacity: user.status === 'Pending' ? 0.7 : 1 }}
                className="hover:bg-zinc-800 transition-colors">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="rounded-full flex items-center justify-center font-bold text-xs text-white"
                      style={{ backgroundColor: user.avatarColor, width: '36px', height: '36px', minWidth: '36px' }}
                    >
                      {user.initials}
                    </div>
                    <span className="text-sm font-medium text-white">{user.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm" style={{ color: '#A3A3A3' }}>{user.email}</td>
                <td className="px-4 py-4">
                  <select
                    value={user.role}
                    onChange={e => updateRole(user.id, e.target.value as Role)}
                    className="text-xs px-2 py-1 rounded-full font-semibold cursor-pointer"
                    style={{
                      backgroundColor: roleConfig[user.role].bg,
                      color: roleConfig[user.role].color,
                      border: `1px solid ${roleConfig[user.role].color}40`
                    }}
                  >
                    {(Object.keys(roleConfig) as Role[]).map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td className="px-4 py-4">
                  <span className="text-xs px-2 py-1 rounded-full font-semibold"
                    style={{
                      backgroundColor: user.status === 'Active' ? '#14532D' : '#1C1C1C',
                      color: user.status === 'Active' ? '#22C55E' : '#737373'
                    }}>
                    {user.status}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm" style={{ color: '#737373' }}>{user.lastActive}</td>
                <td className="px-4 py-4">
                  <div className="flex gap-2">
                    <button
                      className="p-1.5 rounded transition-colors hover:bg-zinc-700"
                      style={{ color: '#D4AF37' }}
                      title="Edit User"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => removeUser(user.id)}
                      className="p-1.5 rounded transition-colors hover:bg-zinc-700"
                      style={{ color: '#EF4444' }}
                      title="Remove User"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Permissions Info */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {(Object.keys(roleConfig) as Role[]).map(role => (
          <div key={role} className="rounded-xl p-4" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <div className="flex items-center gap-2 mb-3">
              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full font-semibold"
                style={{ backgroundColor: roleConfig[role].bg, color: roleConfig[role].color }}>
                {roleConfig[role].icon} {role}
              </span>
            </div>
            <ul className="space-y-1 text-xs" style={{ color: '#A3A3A3' }}>
              {role === 'Admin' && (
                <>
                  <li>✓ Full platform access</li>
                  <li>✓ Manage users & billing</li>
                  <li>✓ Connect integrations</li>
                  <li>✓ All analytics & campaigns</li>
                </>
              )}
              {role === 'Media Buyer' && (
                <>
                  <li>✓ View & manage campaigns</li>
                  <li>✓ Create & edit ad creatives</li>
                  <li>✓ View analytics & reports</li>
                  <li>✗ User management</li>
                </>
              )}
              {role === 'Viewer' && (
                <>
                  <li>✓ View dashboards</li>
                  <li>✓ Read-only analytics</li>
                  <li>✗ Edit campaigns</li>
                  <li>✗ Create creatives</li>
                </>
              )}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
