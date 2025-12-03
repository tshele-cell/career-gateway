import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';
import { Briefcase, MapPin, DollarSign, Search } from 'lucide-react';

interface Job {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  description: string;
  requirements: string;
  location: string;
  salary: string;
  type: string;
  postedAt: string;
}

export default function JobSearch() {
  const { currentUser } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [myApplications, setMyApplications] = useState<any[]>([]);

  useEffect(() => {
    loadJobs();
    loadMyApplications();
  }, []);

  async function loadJobs() {
    try {
      const snapshot = await getDocs(collection(db, 'jobs'));
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Job[];
      
      setJobs(data);
    } catch (error) {
      console.error('Error loading jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }

  async function loadMyApplications() {
    try {
      const q = query(
        collection(db, 'jobApplications'),
        where('studentId', '==', currentUser?.uid)
      );
      const snapshot = await getDocs(q);
      const apps = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMyApplications(apps);
    } catch (error) {
      console.error('Error loading applications:', error);
    }
  }

  async function handleApply(job: Job) {
    const hasApplied = myApplications.some((app) => app.jobId === job.id);
    if (hasApplied) {
      toast.error('You have already applied to this job');
      return;
    }

    try {
      await addDoc(collection(db, 'jobApplications'), {
        studentId: currentUser?.uid,
        jobId: job.id,
        companyId: job.companyId,
        status: 'pending',
        appliedAt: new Date().toISOString(),
      });
      
      toast.success('Job application submitted successfully');
      loadMyApplications();
    } catch (error) {
      console.error('Error applying:', error);
      toast.error('Failed to submit application');
    }
  }

  function hasApplied(jobId: string) {
    return myApplications.some((app) => app.jobId === jobId);
  }

  const filteredJobs = jobs.filter((job) =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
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
      <h1 className="text-3xl text-gray-900 mb-8">Job Search</h1>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search jobs by title, company, or location..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-600">No jobs available at the moment</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <div key={job.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl text-gray-900 mb-2">{job.title}</h3>
                  <p className="text-gray-600 mb-4">{job.companyName}</p>
                  
                  <div className="flex flex-wrap gap-4 mb-4 text-gray-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {job.location}
                    </div>
                    {job.salary && (
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        {job.salary}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      {job.type}
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mb-2">{job.description}</p>
                  
                  <div className="mt-4">
                    <p className="text-sm text-gray-700 mb-1">Requirements:</p>
                    <p className="text-sm text-gray-600">{job.requirements}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => handleApply(job)}
                  disabled={hasApplied(job.id)}
                  className="ml-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {hasApplied(job.id) ? 'Applied' : 'Apply Now'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
