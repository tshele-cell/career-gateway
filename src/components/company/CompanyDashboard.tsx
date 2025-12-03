import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  Settings,
  LogOut,
  GraduationCap 
} from 'lucide-react';
import CompanyHome from './CompanyHome';
import PostJobs from './PostJobs';
import ViewApplicants from './ViewApplicants';
import CompanyProfile from './CompanyProfile';

export default function CompanyDashboard() {
  const { logout, userProfile } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/company/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/company/jobs', icon: Briefcase, label: 'Job Postings' },
    { path: '/company/applicants', icon: Users, label: 'Applicants' },
    { path: '/company/profile', icon: Settings, label: 'Profile' },
  ];

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  // Check if company is approved
  if (userProfile?.status === 'pending') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mb-4">
            <GraduationCap className="w-8 h-8 text-yellow-600" />
          </div>
          <h1 className="text-2xl text-gray-900 mb-2">Account Pending Approval</h1>
          <p className="text-gray-600 mb-6">
            Your company account is currently under review. You will be able to access the dashboard once an administrator approves your account.
          </p>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  if (userProfile?.status === 'suspended') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
            <GraduationCap className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl text-gray-900 mb-2">Account Suspended</h1>
          <p className="text-gray-600 mb-6">
            Your company account has been suspended. Please contact the administrator for more information.
          </p>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg">
        <div className="p-6 border-b">
          <div className="flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-blue-600" />
            <div>
              <div className="text-gray-900">Company Portal</div>
              <div className="text-sm text-gray-600">
                {userProfile?.companyName || 'Loading...'}
              </div>
            </div>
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
          <Route path="/dashboard" element={<CompanyHome />} />
          <Route path="/jobs" element={<PostJobs />} />
          <Route path="/applicants" element={<ViewApplicants />} />
          <Route path="/profile" element={<CompanyProfile />} />
        </Routes>
      </main>
    </div>
  );
}
