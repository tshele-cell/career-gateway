import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';

interface Application {
  id: string;
  studentId: string;
  studentName: string;
  courseName: string;
  status: string;
  appliedAt: string;
}

export default function ViewApplications() {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'admitted' | 'rejected'>('all');

  useEffect(() => {
    if (currentUser) {
      loadApplications();
    }
  }, [currentUser]);

  async function loadApplications() {
    try {
      const q = query(
        collection(db, 'applications'),
        where('institutionId', '==', currentUser?.uid)
      );
      const snapshot = await getDocs(q);
      
      const data = await Promise.all(
        snapshot.docs.map(async (applicationDoc) => {
          const appData = applicationDoc.data();
          
          // Fetch student details
          const studentDoc = await getDoc(doc(db, 'students', appData.studentId));
          const studentData = studentDoc.data();
          
          // Fetch course details
          const courseDoc = await getDoc(doc(db, 'courses', appData.courseId));
          const courseData = courseDoc.data();
          
          return {
            id: applicationDoc.id,
            studentId: appData.studentId,
            studentName: `${studentData?.firstName || ''} ${studentData?.lastName || ''}`,
            courseName: courseData?.name || 'Unknown Course',
            status: appData.status,
            appliedAt: appData.appliedAt,
          };
        })
      );
      
      setApplications(data);
    } catch (error) {
      console.error('Error loading applications:', error);
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }

  const filteredApplications = applications.filter((app) => {
    if (filter === 'all') return true;
    return app.status === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl text-gray-900 mb-8">View Applications</h1>

      <div className="mb-6 flex gap-2">
        {['all', 'pending', 'admitted', 'rejected'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-gray-700">Student Name</th>
              <th className="px-6 py-3 text-left text-gray-700">Course</th>
              <th className="px-6 py-3 text-left text-gray-700">Applied Date</th>
              <th className="px-6 py-3 text-left text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredApplications.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-600">
                  No applications found
                </td>
              </tr>
            ) : (
              filteredApplications.map((app) => (
                <tr key={app.id}>
                  <td className="px-6 py-4 text-gray-900">{app.studentName}</td>
                  <td className="px-6 py-4 text-gray-600">{app.courseName}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(app.appliedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded-full text-sm ${
                        app.status === 'admitted'
                          ? 'bg-green-100 text-green-800'
                          : app.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
