import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  GraduationCap, 
  FileText, 
  Bell, 
  Clock, 
  Settings, 
  LogOut,
  ShieldCheck,
  Search,
  MapPin
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

const Sidebar = () => {
  const location = useLocation();
  const { logout, user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Scholarships', path: '/scholarships', icon: Search },
    { name: 'My Applications', path: '/applications', icon: FileText },
    { name: 'Deadlines', path: '/deadlines', icon: Clock },
    { name: 'Offline Centers', path: '/centers', icon: MapPin },
    { name: 'Notifications', path: '/notifications', icon: Bell },
  ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin Panel', path: '/admin', icon: ShieldCheck });
  }

  return (
    <aside className="flex w-64 flex-col border-r border-purple-100 bg-white">
      <div className="flex h-20 items-center gap-2 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white">
          <GraduationCap size={24} />
        </div>
        <span className="font-display text-lg font-bold text-brand-secondary">Scholarly AI</span>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-6">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
              location.pathname === item.path
                ? "bg-purple-50 text-brand-primary"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
            )}
          >
            <item.icon size={20} />
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="border-t border-purple-100 p-4">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition-all hover:bg-red-50"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
