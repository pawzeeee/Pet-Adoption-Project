import { Home, Users, Book, CreditCard, Bell, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/admin',               icon: Home,       label: 'Dashboard' },
  { to: '/admin/pets',          icon: Book,       label: 'Katalog'   },
  { to: '/admin/users',         icon: Users,      label: 'Users'     },
  { to: '/admin/donations',     icon: CreditCard, label: 'Donasi'    },
  { to: '/admin/notifications', icon: Bell,       label: 'Adopsi'    },
];

const Sidebar = () => {
  const { pathname } = useLocation();

  const isActive = (to) =>
    to === '/admin' ? pathname === '/admin' : pathname.startsWith(to);

  return (
    <aside className="w-[72px] shrink-0 bg-[#ffa552] rounded-3xl flex flex-col items-center py-6 px-2 text-white shadow-lg self-start sticky top-6 gap-2">
      {/* Nav items atas */}
      <div className="flex flex-col items-center gap-1 w-full">
        {navItems.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            title={label}
            className={`
              relative group w-full flex flex-col items-center justify-center gap-1
              py-3 px-1 rounded-2xl transition-all duration-200
              ${isActive(to)
                ? 'bg-white/30 shadow-inner'
                : 'hover:bg-white/20'}
            `}
          >
            <Icon size={22} strokeWidth={isActive(to) ? 2.5 : 1.8} />
            <span className={`text-[9px] font-semibold leading-none tracking-wide text-center
              ${isActive(to) ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}
            >
            </span>

            <span className="
              pointer-events-none absolute left-full ml-3 z-50
              whitespace-nowrap bg-gray-900 text-[#F9F3EA] text-xs font-semibold
              px-3 py-1.5 rounded-xl shadow-xl
              opacity-0 group-hover:opacity-100
              translate-x-1 group-hover:translate-x-0
              transition-all duration-200
            ">
              {label}
            </span>
          </Link>
        ))}
      </div>

      {/* Garis pemisah */}
      <div className="w-8 h-px bg-[#F9F3EA]/30 my-1" />

      <Link
        to="/admin/settings"
        title="Pengaturan"
        className={`
          relative group w-full flex flex-col items-center justify-center gap-1
          py-3 px-1 rounded-2xl transition-all duration-200
          ${isActive('/admin/settings')
            ? 'bg-white/30 shadow-inner'
            : 'hover:bg-white/20'}
        `}
      >
        <Settings size={22} strokeWidth={isActive('/admin/settings') ? 2.5 : 1.8} />
        <span className={`text-[9px] font-semibold leading-none text-center
          ${isActive('/admin/settings') ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}
        >
        </span>

        <span className="
          pointer-events-none absolute left-full ml-3 z-50
          whitespace-nowrap bg-gray-900 text-[#F9F3EA] text-xs font-semibold
          px-3 py-1.5 rounded-xl shadow-xl
          opacity-0 group-hover:opacity-100
          translate-x-1 group-hover:translate-x-0
          transition-all duration-200
        ">
          Pengaturan
        </span>
      </Link>
    </aside>
  );
};

export default Sidebar;