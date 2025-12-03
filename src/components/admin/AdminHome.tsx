import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Building2, Users, Briefcase, GraduationCap } from 'lucide-react';

export default function AdminHome() {
  const [stats, setStats] = useState({
    institutions: 0,
    students: 0,
    companies: 0,
    pendingCompanies: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const [institutionsSnap, studentsSnap, companiesSnap, pendingSnap] = await Promise.all([
        getDocs(collection(db, 'institutions')),
        getDocs(collection(db, 'students')),
        getDocs(collection(db, 'companies')),
        getDocs(query(collection(db, 'companies'), where('status', '==', 'pending'))),
      ]);

      setStats({
        institutions: institutionsSnap.size,
        students: studentsSnap.size,
        companies: companiesSnap.size,
        pendingCompanies: pendingSnap.size,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl text-gray-900 mb-8">Admin Dashboard</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<Building2 className="w-8 h-8 text-blue-600" />}
          title="Institutions"
          value={stats.institutions}
          bgColor="bg-blue-50"
        />
        <StatCard
          icon={<GraduationCap className="w-8 h-8 text-green-600" />}
          title="Students"
          value={stats.students}
          bgColor="bg-green-50"
        />
        <StatCard
          icon={<Briefcase className="w-8 h-8 text-purple-600" />}
          title="Companies"
          value={stats.companies}
          bgColor="bg-purple-50"
        />
        <StatCard
          icon={<Users className="w-8 h-8 text-orange-600" />}
          title="Pending Approvals"
          value={stats.pendingCompanies}
          bgColor="bg-orange-50"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <QuickAction title="Add New Institution" href="/admin/institutions" />
            <QuickAction title="Approve Pending Companies" href="/admin/companies" />
            <QuickAction title="View System Reports" href="/admin/reports" />
            <QuickAction title="Manage Users" href="/admin/users" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">Recent Activity</h2>
          <p className="text-gray-600">Activity feed coming soon...</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, bgColor }: any) {
  return (
    <div className={`${bgColor} rounded-lg p-6`}>
      <div className="flex items-center gap-4">
        <div>{icon}</div>
        <div>
          <div className="text-2xl text-gray-900">{value}</div>
          <div className="text-gray-600">{title}</div>
        </div>
      </div>
    </div>
  );
}

function QuickAction({ title, href }: { title: string; href: string }) {
  return (
    <a
      href={href}
      className="block px-4 py-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
    >
      {title}
    </a>
  );
}
