import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Building2, 
  Briefcase, 
  Users, 
  FileText, 
  LogOut,
  GraduationCap 
} from 'lucide-react';
import AdminHome from './AdminHome';
import ManageInstitutions from './ManageInstitutions';
import ManageCompanies from './ManageCompanies';
import ManageUsers from './ManageUsers';
import SystemReports from './SystemReports';

export default function AdminDashboard() {
  const { logout, currentUser } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/institutions', icon: Building2, label: 'Institutions' },
    { path: '/admin/companies', icon: Briefcase, label: 'Companies' },
    { path: '/admin/users', icon: Users, label: 'Users' },
    { path: '/admin/reports', icon: FileText, label: 'Reports' },
  ];

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg">
        <div className="p-6 border-b">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-blue-600" />
            <span className="text-xl text-gray-900">Admin Panel</span>
          </div>
        </div>

        <nav className="p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <Routes>
          <Route path="/dashboard" element={<AdminHome />} />
          <Route path="/institutions" element={<ManageInstitutions />} />
          <Route path="/companies" element={<ManageCompanies />} />
          <Route path="/users" element={<ManageUsers />} />
          <Route path="/reports" element={<SystemReports />} />
        </Routes>
      </main>
    </div>
  );
}
