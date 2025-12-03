import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function SystemReports() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    try {
      const [institutionsSnap, studentsSnap, companiesSnap, coursesSnap, applicationsSnap, jobsSnap] = await Promise.all([
        getDocs(collection(db, 'institutions')),
        getDocs(collection(db, 'students')),
        getDocs(collection(db, 'companies')),
        getDocs(collection(db, 'courses')),
        getDocs(collection(db, 'applications')),
        getDocs(collection(db, 'jobs')),
      ]);

      setStats({
        institutions: institutionsSnap.size,
        students: studentsSnap.size,
        companies: companiesSnap.size,
        courses: coursesSnap.size,
        applications: applicationsSnap.size,
        jobs: jobsSnap.size,
      });
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const barData = [
    { name: 'Institutions', value: stats.institutions },
    { name: 'Students', value: stats.students },
    { name: 'Companies', value: stats.companies },
    { name: 'Courses', value: stats.courses },
    { name: 'Applications', value: stats.applications },
    { name: 'Jobs', value: stats.jobs },
  ];

  const pieData = [
    { name: 'Students', value: stats.students },
    { name: 'Institutions', value: stats.institutions },
    { name: 'Companies', value: stats.companies },
  ];

  const COLORS = ['#3B82F6', '#10B981', '#8B5CF6'];

  return (
    <div>
      <h1 className="text-3xl text-gray-900 mb-8">System Reports</h1>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">Platform Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">User Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <StatCard title="Total Applications" value={stats.applications} color="blue" />
        <StatCard title="Active Jobs" value={stats.jobs} color="green" />
        <StatCard title="Total Courses" value={stats.courses} color="purple" />
      </div>
    </div>
  );
}

function StatCard({ title, value, color }: { title: string; value: number; color: string }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className={`${colors[color as keyof typeof colors]} rounded-lg p-6`}>
      <div className="text-3xl mb-2">{value}</div>
      <div>{title}</div>
    </div>
  );
}
