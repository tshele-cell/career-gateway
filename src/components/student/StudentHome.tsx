import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { BookOpen, FileText, CheckCircle, Briefcase } from 'lucide-react';

export default function StudentHome() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    applications: 0,
    admitted: 0,
    jobsApplied: 0,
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
      const [applicationsSnap, admittedSnap, pendingSnap] = await Promise.all([
        getDocs(query(collection(db, 'applications'), where('studentId', '==', currentUser?.uid))),
        getDocs(query(collection(db, 'applications'), where('studentId', '==', currentUser?.uid), where('status', '==', 'admitted'))),
        getDocs(query(collection(db, 'applications'), where('studentId', '==', currentUser?.uid), where('status', '==', 'pending'))),
      ]);

      setStats({
        applications: applicationsSnap.size,
        admitted: admittedSnap.size,
        jobsApplied: 0,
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
      <h1 className="text-3xl text-gray-900 mb-8">Welcome Back!</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<FileText className="w-8 h-8 text-blue-600" />}
          title="Applications"
          value={stats.applications}
          bgColor="bg-blue-50"
        />
        <StatCard
          icon={<CheckCircle className="w-8 h-8 text-green-600" />}
          title="Admitted"
          value={stats.admitted}
          bgColor="bg-green-50"
        />
        <StatCard
          icon={<BookOpen className="w-8 h-8 text-purple-600" />}
          title="Pending"
          value={stats.pending}
          bgColor="bg-purple-50"
        />
        <StatCard
          icon={<Briefcase className="w-8 h-8 text-orange-600" />}
          title="Jobs Applied"
          value={stats.jobsApplied}
          bgColor="bg-orange-50"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <QuickAction title="Browse Courses" href="/student/browse" />
            <QuickAction title="View Applications" href="/student/applications" />
            <QuickAction title="Check Admissions" href="/student/admissions" />
            <QuickAction title="Search Jobs" href="/student/jobs" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">Getting Started</h2>
          <ul className="space-y-3 text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-blue-600">1.</span>
              Browse available courses from institutions
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">2.</span>
              Apply to up to 2 courses per institution
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">3.</span>
              Check admission results
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">4.</span>
              Upload transcripts and search for jobs after completion
            </li>
          </ul>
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
