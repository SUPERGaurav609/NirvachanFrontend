import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  MapPin,
  Building2,
  Home,
  Users,
  FileUp,
  Database,
  UserCircle,
  KeyRound,
  LogOut,
  Menu,
  X,
  FilePlus2,
  ListChecks,
  ShieldCheck,
  Landmark,
  Vote,
  MapPinned,
  Hash,
  Printer,
} from 'lucide-react';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const adminLinks = [
    { to: '/admin', label: 'डैशबोर्ड (Dashboard)', icon: LayoutDashboard, end: true },
    { to: '/admin/districts', label: 'जिला (Distt)', icon: MapPin },
    { to: '/admin/panchayats', label: 'तहसील (Tahsil)', icon: Building2 },
    { to: '/admin/blocks', label: 'विकास खण्ड (Block)', icon: Landmark },
    { to: '/admin/gram-panchayats', label: 'ग्राम पंचायत (Gram Panchayat)', icon: Building2 },
    { to: '/admin/polling-centers', label: 'मतदान केन्द्र (Center)', icon: Vote },
    { to: '/admin/polling-booths', label: 'मतदान स्थल (Booth)', icon: MapPinned },
    { to: '/admin/wards', label: 'वार्ड नं० (Ward)', icon: Hash },
    { to: '/admin/villages', label: 'राजस्व ग्राम (Village)', icon: Home },
    { to: '/admin/bulk-upload', label: 'Bulk Upload (Excel)', icon: FileUp },
    { to: '/admin/panchayat-data', label: 'डेटा प्रबंधन (Data)', icon: Database },
    { to: '/admin/print-report', label: 'प्रिंट / Export / PDF', icon: Printer },
    { to: '/admin/employees', label: 'Tahsil Employees', icon: Users },
    { to: '/admin/profile', label: 'Admin Profile', icon: UserCircle },
    { to: '/admin/change-password', label: 'Change Password', icon: KeyRound },
  ];

  const panchayatLinks = [
    { to: '/panchayat', label: 'डैशबोर्ड (Dashboard)', icon: LayoutDashboard, end: true },
    { to: '/panchayat/manage-data', label: 'नया डेटा जोड़ें', icon: FilePlus2 },
    { to: '/panchayat/all-data', label: 'सभी डेटा (All Data)', icon: ListChecks },
    { to: '/panchayat/print-report', label: 'प्रिंट / Export / PDF', icon: Printer },
    { to: '/panchayat/profile', label: 'Profile', icon: UserCircle },
    { to: '/panchayat/change-password', label: 'Change Password', icon: KeyRound },
  ];

  const links = isAdmin ? adminLinks : panchayatLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-orange-50/60 via-sky-50/40 to-emerald-50/60 print:bg-white print:block">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-40 w-64 bg-white border-r border-orange-100 text-slate-800 flex flex-col transition-transform duration-200 print:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-orange-100 bg-gradient-to-r from-orange-50/80 via-sky-50/60 to-emerald-50/80">
          <div className="flex items-center gap-2.5">
            <img
              src="/eci-logo.jpg"
              alt="ECI Logo"
              className="w-9 h-9 rounded-lg object-contain bg-white p-0.5 shrink-0 shadow-sm"
            />
            <div>
              <h1 className="font-bold text-sm leading-tight text-slate-800">Nirvachan</h1>
              <p className="text-[11px] text-orange-600 font-medium">
                {isAdmin ? 'Admin Panel' : 'Tahsil Panel'}
              </p>
            </div>
          </div>
          <button
            className="lg:hidden text-slate-500 hover:text-slate-800"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-500 to-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-orange-50 hover:text-orange-700'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-orange-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20 print:hidden">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="font-semibold text-slate-800 text-sm sm:text-base">
              {isAdmin ? 'Admin Control Center' : `Tahsil: ${user?.panchayat?.name || 'Employee Portal'}`}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div id="google_translate_element" className="print:hidden" />
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-800">{user?.name}</p>
              <p className="text-xs text-slate-500">
                {isAdmin ? 'Administrator' : `${user?.employeeCode || 'Employee'} • ${user?.district?.name || ''}`}
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-100 to-emerald-100 text-orange-700 font-semibold flex items-center justify-center text-sm border border-orange-200">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden print:p-0">{children}</main>
      </div>
    </div>
  );
}
