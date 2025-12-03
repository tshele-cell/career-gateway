import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { BookOpen, Users, FileText, CheckCircle } from 'lucide-react';

export default function InstituteHome() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    courses: 0,
    applications: 0,
    admitted: 0,
    pending: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadStats();
    }
  }, [currentUser]);

  async function loadStats() {
    try {
      const [coursesSnap, applicationsSnap, admittedSnap, pendingSnap] = await Promise.all([
        getDocs(query(collection(db, 'courses'), where('institutionId', '==', currentUser?.uid))),
        getDocs(query(collection(db, 'applications'), where('institutionId', '==', currentUser?.uid))),
        getDocs(query(collection(db, 'applications'), where('institutionId', '==', currentUser?.uid), where('status', '==', 'admitted'))),
        getDocs(query(collection(db, 'applications'), where('institutionId', '==', currentUser?.uid), where('status', '==', 'pending'))),
      ]);

      setStats({
        courses: coursesSnap.size,
        applications: applicationsSnap.size,
        admitted: admittedSnap.size,
        pending: pendingSnap.size,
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
      <h1 className="text-3xl text-gray-900 mb-8">Dashboard</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<BookOpen className="w-8 h-8 text-blue-600" />}
          title="Total Courses"
          value={stats.courses}
          bgColor="bg-blue-50"
        />
        <StatCard
          icon={<FileText className="w-8 h-8 text-purple-600" />}
          title="Applications"
          value={stats.applications}
          bgColor="bg-purple-50"
        />
        <StatCard
          icon={<CheckCircle className="w-8 h-8 text-green-600" />}
          title="Admitted"
          value={stats.admitted}
          bgColor="bg-green-50"
        />
        <StatCard
          icon={<Users className="w-8 h-8 text-orange-600" />}
          title="Pending"
          value={stats.pending}
          bgColor="bg-orange-50"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <QuickAction title="Add New Course" href="/institute/courses" />
            <QuickAction title="View Applications" href="/institute/applications" />
            <QuickAction title="Manage Admissions" href="/institute/admissions" />
            <QuickAction title="Update Profile" href="/institute/profile" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">Recent Activity</h2>
          <p className="text-gray-600">Recent applications and updates will appear here...</p>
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
