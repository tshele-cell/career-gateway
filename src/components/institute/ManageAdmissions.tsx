import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, updateDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';
import { Check, X } from 'lucide-react';

interface Application {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseName: string;
  courseId: string;
  status: string;
  appliedAt: string;
}

export default function ManageAdmissions() {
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
        where('institutionId', '==', currentUser?.uid),
        where('status', '==', 'pending')
      );
      const snapshot = await getDocs(q);
      
      const data = await Promise.all(
        snapshot.docs.map(async (applicationDoc) => {
          const appData = applicationDoc.data();
          
          const studentDoc = await getDoc(doc(db, 'students', appData.studentId));
          const studentData = studentDoc.data();
          
          const courseDoc = await getDoc(doc(db, 'courses', appData.courseId));
          const courseData = courseDoc.data();
          
          return {
            id: applicationDoc.id,
            studentId: appData.studentId,
            studentName: `${studentData?.firstName || ''} ${studentData?.lastName || ''}`,
            studentEmail: studentData?.email || '',
            courseName: courseData?.name || 'Unknown Course',
            courseId: appData.courseId,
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

  async function handleAdmit(applicationId: string) {
    try {
      await updateDoc(doc(db, 'applications', applicationId), {
        status: 'admitted',
        admittedAt: new Date().toISOString(),
      });
      toast.success('Student admitted successfully');
      loadApplications();
    } catch (error) {
      console.error('Error admitting student:', error);
      toast.error('Failed to admit student');
    }
  }

  async function handleReject(applicationId: string) {
    try {
      await updateDoc(doc(db, 'applications', applicationId), {
        status: 'rejected',
        rejectedAt: new Date().toISOString(),
      });
      toast.success('Application rejected');
      loadApplications();
    } catch (error) {
      console.error('Error rejecting application:', error);
      toast.error('Failed to reject application');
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
      <h1 className="text-3xl text-gray-900 mb-8">Manage Admissions</h1>

      {applications.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-600">No pending applications</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700">Student Name</th>
                <th className="px-6 py-3 text-left text-gray-700">Email</th>
                <th className="px-6 py-3 text-left text-gray-700">Course</th>
                <th className="px-6 py-3 text-left text-gray-700">Applied Date</th>
                <th className="px-6 py-3 text-left text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {applications.map((app) => (
                <tr key={app.id}>
                  <td className="px-6 py-4 text-gray-900">{app.studentName}</td>
                  <td className="px-6 py-4 text-gray-600">{app.studentEmail}</td>
                  <td className="px-6 py-4 text-gray-600">{app.courseName}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(app.appliedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAdmit(app.id)}
                        className="flex items-center gap-1 px-3 py-1 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                      >
                        <Check className="w-4 h-4" />
                        Admit
                      </button>
                      <button
                        onClick={() => handleReject(app.id)}
                        className="flex items-center gap-1 px-3 py-1 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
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
