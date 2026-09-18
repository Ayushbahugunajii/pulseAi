import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { PanelLeft, ChevronDown, Search, Bell } from 'lucide-react';
import { usePulseStore } from '@/store/usePulseStore';
import { users } from '@/lib/mockData';
import { cx } from '@/lib/utils';
import Logo from '@/components/ui/Logo';
import { Avatar } from '@/components/ui/Avatar';

export default function Topbar({ onSidebar, boardName }) {
  const [open, setOpen] = useState(null);
  const { user, logout, notifications: notes, markNotificationsRead } = usePulseStore();
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-panel border-b border-border flex items-center px-4 gap-4 shrink-0">
      <button className="lg:hidden p-2 hover:bg-nested rounded" onClick={onSidebar}>
        <PanelLeft size={18} />
      </button>
      <Logo />
      <div className="hidden md:flex items-center text-sm text-textSecondary gap-2 ml-4">
        <span>Workspace</span>
        <ChevronDown size={14} />
        <span className="text-textPrimary font-semibold">{boardName || 'Overview'}</span>
      </div>
      <div className="flex-1 max-w-xl mx-auto relative">
        <Search className="absolute left-3 top-2.5 text-textSecondary" size={17} />
        <input
          className="w-full h-9 bg-nested/60 border border-border rounded-lg pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-accent"
          placeholder="Search boards, cards, and people"
        />
      </div>
      <div className="relative">
        <button className="p-2 rounded-lg hover:bg-nested" onClick={() => setOpen(open === 'notes' ? null : 'notes')}>
          <Bell size={19} />
          {notes.some((n) => n.unread) && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger" />}
        </button>
        {open === 'notes' && (
          <div className="absolute right-0 top-11 w-80 bg-panel shadow-large border border-border rounded-xl z-30">
            <div className="p-3 flex justify-between border-b border-border">
              <b className="text-sm">Notifications</b>
              <button className="text-xs text-textSecondary hover:text-textPrimary" onClick={markNotificationsRead}>
                Mark all as read
              </button>
            </div>
            {notes.map((n) => (
              <div key={n.id} className={cx('p-3 border-b border-border last:border-0', n.unread && 'bg-accent/10')}>
                <div className="text-sm font-semibold">{n.title}</div>
                <div className="text-xs text-textSecondary">{n.body}</div>
                <div className="text-[11px] text-textSecondary mt-1">{n.time}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="relative">
        <button onClick={() => setOpen(open === 'user' ? null : 'user')} className="flex items-center gap-2 rounded-lg hover:bg-nested p-1">
          <Avatar user={user || users[0]} />
          <ChevronDown size={14} />
        </button>
        {open === 'user' && (
          <div className="absolute right-0 top-11 w-44 bg-panel shadow-large border border-border rounded-xl p-1 z-30">
            <Link className="block px-3 py-2 text-sm rounded hover:bg-nested" to="/settings/profile">
              Profile
            </Link>
            <Link className="block px-3 py-2 text-sm rounded hover:bg-nested" to="/settings/profile">
              Settings
            </Link>
            <button
              className="w-full text-left px-3 py-2 text-sm rounded hover:bg-nested text-danger"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
