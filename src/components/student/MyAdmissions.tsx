import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, getDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';
import { CheckCircle } from 'lucide-react';

interface Admission {
  id: string;
  courseName: string;
  institutionName: string;
  institutionId: string;
  admittedAt: string;
}

export default function MyAdmissions() {
  const { currentUser } = useAuth();
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAdmission, setSelectedAdmission] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      loadAdmissions();
    }
  }, [currentUser]);

  async function loadAdmissions() {
    try {
      const q = query(
        collection(db, 'applications'),
        where('studentId', '==', currentUser?.uid),
        where('status', '==', 'admitted')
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
            institutionId: appData.institutionId,
            admittedAt: appData.admittedAt || appData.appliedAt,
          };
        })
      );
      
      setAdmissions(data);
    } catch (error) {
      console.error('Error loading admissions:', error);
      toast.error('Failed to load admissions');
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectInstitution(admissionId: string, institutionId: string) {
    if (!confirm('Are you sure you want to accept this admission? This will reject all other admissions.')) {
      return;
    }

    try {
      // Update selected admission
      await updateDoc(doc(db, 'applications', admissionId), {
        selected: true,
        selectedAt: new Date().toISOString(),
      });

      // Reject other admissions
      const otherAdmissions = admissions.filter((a) => a.id !== admissionId);
      for (const admission of otherAdmissions) {
        await updateDoc(doc(db, 'applications', admission.id), {
          status: 'rejected',
          rejectedAt: new Date().toISOString(),
        });
      }

      toast.success('Admission accepted successfully!');
      setSelectedAdmission(admissionId);
      loadAdmissions();
    } catch (error) {
      console.error('Error selecting institution:', error);
      toast.error('Failed to process selection');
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
      <h1 className="text-3xl text-gray-900 mb-8">My Admissions</h1>

      {admissions.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-600 mb-4">No admissions yet</p>
          <p className="text-gray-600">Check back later for admission results</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-6">
            <p className="text-blue-800">
              Congratulations! You have been admitted to {admissions.length} institution(s). 
              Please select one to continue.
            </p>
          </div>

          {admissions.map((admission) => (
            <div key={admission.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                    <h3 className="text-xl text-gray-900">{admission.institutionName}</h3>
                  </div>
                  <p className="text-gray-600 mb-2">
                    <span className="text-gray-700">Course:</span> {admission.courseName}
                  </p>
                  <p className="text-gray-600">
                    <span className="text-gray-700">Admitted on:</span>{' '}
                    {new Date(admission.admittedAt).toLocaleDateString()}
                  </p>
                </div>
                
                <button
                  onClick={() => handleSelectInstitution(admission.id, admission.institutionId)}
                  disabled={selectedAdmission !== null}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {selectedAdmission === admission.id ? 'Selected' : 'Accept'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
