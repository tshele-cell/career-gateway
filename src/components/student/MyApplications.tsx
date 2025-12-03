import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, getDoc, doc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';

interface Application {
  id: string;
  courseName: string;
  institutionName: string;
  status: string;
  appliedAt: string;
}

export default function MyApplications() {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadApplications();
    }
  }, [currentUser]);

  async function loadApplications() {
    try {
      const q = query(
        collection(db, 'applications'),
        where('studentId', '==', currentUser?.uid)
      );
      const snapshot = await getDocs(q);
      
      const data = await Promise.all(
        snapshot.docs.map(async (applicationDoc) => {
          const appData = applicationDoc.data();
          
          const courseDoc = await getDoc(doc(db, 'courses', appData.courseId));
          const courseData = courseDoc.data();
          
          const institutionDoc = await getDoc(doc(db, 'institutions', appData.institutionId));
          const institutionData = institutionDoc.data();
          
          return {
            id: applicationDoc.id,
            courseName: courseData?.name || 'Unknown Course',
            institutionName: institutionData?.name || 'Unknown Institution',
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl text-gray-900 mb-8">My Applications</h1>

      {applications.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-600 mb-4">You haven't applied to any courses yet</p>
          <a
            href="/student/browse"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse Courses
          </a>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700">Institution</th>
                <th className="px-6 py-3 text-left text-gray-700">Course</th>
                <th className="px-6 py-3 text-left text-gray-700">Applied Date</th>
                <th className="px-6 py-3 text-left text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {applications.map((app) => (
                <tr key={app.id}>
                  <td className="px-6 py-4 text-gray-900">{app.institutionName}</td>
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
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
