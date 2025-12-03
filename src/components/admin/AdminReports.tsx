import DashboardLayout from '../shared/DashboardLayout';
import { LayoutDashboard, Building2, Briefcase, FileText, Download, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';

export default function AdminReports() {
  const [stats, setStats] = useState({
    totalInstitutions: 0,
    activeInstitutions: 0,
    totalCompanies: 0,
    activeCompanies: 0,
    totalStudents: 0,
    totalApplications: 0,
    totalJobs: 0,
    totalJobApplications: 0
  });
  const [loading, setLoading] = useState(true);

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { path: '/admin/institutions', label: 'Institutions', icon: <Building2 className="w-5 h-5" /> },
    { path: '/admin/companies', label: 'Companies', icon: <Briefcase className="w-5 h-5" /> },
    { path: '/admin/reports', label: 'Reports', icon: <FileText className="w-5 h-5" /> }
  ];

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [institutesSnap, companiesSnap, studentsSnap, applicationsSnap, jobsSnap, jobAppsSnap] = await Promise.all([
        getDocs(collection(db, 'institutes')),
        getDocs(collection(db, 'companies')),
        getDocs(collection(db, 'students')),
        getDocs(collection(db, 'applications')),
        getDocs(collection(db, 'jobs')),
        getDocs(collection(db, 'jobApplications'))
      ]);

      const institutes = institutesSnap.docs.map(doc => doc.data());
      const companies = companiesSnap.docs.map(doc => doc.data());

      setStats({
        totalInstitutions: institutesSnap.size,
        activeInstitutions: institutes.filter((i: any) => i.status === 'active').length,
        totalCompanies: companiesSnap.size,
        activeCompanies: companies.filter((c: any) => c.status === 'active').length,
        totalStudents: studentsSnap.size,
        totalApplications: applicationsSnap.size,
        totalJobs: jobsSnap.size,
        totalJobApplications: jobAppsSnap.size
      });
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    const reportData = `
Career Gateway Lesotho - System Report
Generated: ${new Date().toLocaleString()}

INSTITUTIONS
Total Institutions: ${stats.totalInstitutions}
Active Institutions: ${stats.activeInstitutions}

COMPANIES
Total Companies: ${stats.totalCompanies}
Active Companies: ${stats.activeCompanies}

STUDENTS
Total Students: ${stats.totalStudents}
Total Applications: ${stats.totalApplications}

EMPLOYMENT
Total Job Postings: ${stats.totalJobs}
Total Job Applications: ${stats.totalJobApplications}
    `;

    const blob = new Blob([reportData], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-report-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout title="Admin Panel" menuItems={menuItems}>
      <div>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl text-gray-900">System Reports</h1>
          <button
            onClick={exportReport}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Download className="w-5 h-5" />
            Export Report
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Institutions Report */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl text-gray-900 mb-4 flex items-center gap-2">
                <Building2 className="w-6 h-6 text-green-600" />
                Institutions Overview
              </h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Institutions</p>
                  <p className="text-2xl text-gray-900">{stats.totalInstitutions}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Active</p>
                  <p className="text-2xl text-green-700">{stats.activeInstitutions}</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Pending/Suspended</p>
                  <p className="text-2xl text-yellow-700">{stats.totalInstitutions - stats.activeInstitutions}</p>
                </div>
              </div>
            </div>

            {/* Companies Report */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl text-gray-900 mb-4 flex items-center gap-2">
                <Briefcase className="w-6 h-6 text-purple-600" />
                Companies Overview
              </h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Companies</p>
                  <p className="text-2xl text-gray-900">{stats.totalCompanies}</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Active</p>
                  <p className="text-2xl text-purple-700">{stats.activeCompanies}</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Pending/Suspended</p>
                  <p className="text-2xl text-yellow-700">{stats.totalCompanies - stats.activeCompanies}</p>
                </div>
              </div>
            </div>

            {/* Student & Applications Report */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-blue-600" />
                Student Activity
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Students</p>
                  <p className="text-2xl text-blue-700">{stats.totalStudents}</p>
                </div>
                <div className="p-4 bg-indigo-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Course Applications</p>
                  <p className="text-2xl text-indigo-700">{stats.totalApplications}</p>
                </div>
              </div>
            </div>

            {/* Employment Report */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl text-gray-900 mb-4 flex items-center gap-2">
                <Briefcase className="w-6 h-6 text-orange-600" />
                Employment Activity
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-orange-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Job Postings</p>
                  <p className="text-2xl text-orange-700">{stats.totalJobs}</p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Job Applications</p>
                  <p className="text-2xl text-red-700">{stats.totalJobApplications}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
