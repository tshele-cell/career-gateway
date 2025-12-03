import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  CheckCircle, 
  Briefcase,
  Settings,
  LogOut,
  GraduationCap 
} from 'lucide-react';
import StudentHome from './StudentHome';
import BrowseCourses from './BrowseCourses';
import MyApplications from './MyApplications';
import MyAdmissions from './MyAdmissions';
import JobSearch from './JobSearch';
import StudentProfile from './StudentProfile';

export default function StudentDashboard() {
  const { logout, userProfile } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/student/browse', icon: BookOpen, label: 'Browse Courses' },
    { path: '/student/applications', icon: FileText, label: 'My Applications' },
    { path: '/student/admissions', icon: CheckCircle, label: 'Admissions' },
    { path: '/student/jobs', icon: Briefcase, label: 'Job Search' },
    { path: '/student/profile', icon: Settings, label: 'Profile' },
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
            <div>
              <div className="text-gray-900">Student Portal</div>
              <div className="text-sm text-gray-600">
                {userProfile?.firstName || 'Loading...'}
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
          <Route path="/dashboard" element={<StudentHome />} />
          <Route path="/browse" element={<BrowseCourses />} />
          <Route path="/applications" element={<MyApplications />} />
          <Route path="/admissions" element={<MyAdmissions />} />
          <Route path="/jobs" element={<JobSearch />} />
          <Route path="/profile" element={<StudentProfile />} />
        </Routes>
      </main>
    </div>
  );
}
