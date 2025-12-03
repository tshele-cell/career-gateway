import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, query, where, getDoc, doc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';
import { Search, MapPin, Clock } from 'lucide-react';

interface Course {
  id: string;
  name: string;
  faculty: string;
  duration: string;
  description: string;
  requirements: string;
  capacity: number;
  institutionId: string;
  institutionName: string;
}

export default function BrowseCourses() {
  const { currentUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [myApplications, setMyApplications] = useState<any[]>([]);

  useEffect(() => {
    loadCourses();
    loadMyApplications();
  }, []);

  async function loadCourses() {
    try {
      const snapshot = await getDocs(collection(db, 'courses'));
      
      const data = await Promise.all(
        snapshot.docs.map(async (courseDoc) => {
          const courseData = courseDoc.data();
          
          const institutionDoc = await getDoc(doc(db, 'institutions', courseData.institutionId));
          const institutionData = institutionDoc.data();
          
          return {
            id: courseDoc.id,
            ...courseData,
            institutionName: institutionData?.name || 'Unknown Institution',
          };
        })
      );
      
      setCourses(data as Course[]);
    } catch (error) {
      console.error('Error loading courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  }

  async function loadMyApplications() {
    try {
      const q = query(
        collection(db, 'applications'),
        where('studentId', '==', currentUser?.uid)
      );
      const snapshot = await getDocs(q);
      const apps = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMyApplications(apps);
    } catch (error) {
      console.error('Error loading applications:', error);
    }
  }

  async function handleApply(course: Course) {
    // Check if already applied
    const existingApp = myApplications.find((app) => app.courseId === course.id);
    if (existingApp) {
      toast.error('You have already applied to this course');
      return;
    }

    // Check max 2 applications per institution
    const institutionApps = myApplications.filter((app) => app.institutionId === course.institutionId);
    if (institutionApps.length >= 2) {
      toast.error('You can only apply to a maximum of 2 courses per institution');
      return;
    }

    try {
      await addDoc(collection(db, 'applications'), {
        studentId: currentUser?.uid,
        courseId: course.id,
        institutionId: course.institutionId,
        status: 'pending',
        appliedAt: new Date().toISOString(),
      });
      
      toast.success('Application submitted successfully');
      loadMyApplications();
    } catch (error) {
      console.error('Error applying:', error);
      toast.error('Failed to submit application');
    }
  }

  function hasApplied(courseId: string) {
    return myApplications.some((app) => app.courseId === courseId);
  }

  function canApplyToInstitution(institutionId: string) {
    const institutionApps = myApplications.filter((app) => app.institutionId === institutionId);
    return institutionApps.length < 2;
  }

  const filteredCourses = courses.filter((course) =>
    course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.faculty.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.institutionName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl text-gray-900 mb-8">Browse Courses</h1>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search courses, faculties, or institutions..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => (
          <div key={course.id} className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl text-gray-900 mb-2">{course.name}</h3>
            
            <div className="space-y-2 mb-4">
              <p className="text-gray-600 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {course.institutionName}
              </p>
              <p className="text-gray-600">
                <span className="text-gray-700">Faculty:</span> {course.faculty}
              </p>
              <p className="text-gray-600 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {course.duration}
              </p>
              <p className="text-gray-600">{course.description}</p>
              <div className="pt-2">
                <p className="text-sm text-gray-700">Requirements:</p>
                <p className="text-sm text-gray-600">{course.requirements}</p>
              </div>
            </div>

            <button
              onClick={() => handleApply(course)}
              disabled={hasApplied(course.id) || !canApplyToInstitution(course.institutionId)}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {hasApplied(course.id)
                ? 'Already Applied'
                : !canApplyToInstitution(course.institutionId)
                ? 'Max Applications Reached'
                : 'Apply Now'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
