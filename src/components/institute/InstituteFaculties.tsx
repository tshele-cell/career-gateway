import DashboardLayout from '../shared/DashboardLayout';
import { LayoutDashboard, BookOpen, FileText, Users, CheckCircle, Plus, Edit, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';

export default function InstituteFaculties() {
  const { currentUser } = useAuth();
  const [faculties, setFaculties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    dean: ''
  });

  const menuItems = [
    { path: '/institute', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { path: '/institute/faculties', label: 'Faculties', icon: <BookOpen className="w-5 h-5" /> },
    { path: '/institute/courses', label: 'Courses', icon: <FileText className="w-5 h-5" /> },
    { path: '/institute/applications', label: 'Applications', icon: <Users className="w-5 h-5" /> },
    { path: '/institute/admissions', label: 'Admissions', icon: <CheckCircle className="w-5 h-5" /> }
  ];

  useEffect(() => {
    if (currentUser) {
      fetchFaculties();
    }
  }, [currentUser]);

  const fetchFaculties = async () => {
    if (!currentUser) return;

    try {
      const q = query(collection(db, 'faculties'), where('instituteId', '==', currentUser.uid));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setFaculties(data);
    } catch (error) {
      console.error('Error fetching faculties:', error);
      toast.error('Failed to load faculties');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      if (editingFaculty) {
        await updateDoc(doc(db, 'faculties', editingFaculty.id), formData);
        toast.success('Faculty updated successfully');
      } else {
        await addDoc(collection(db, 'faculties'), {
          ...formData,
          instituteId: currentUser.uid,
          createdAt: new Date().toISOString()
        });
        toast.success('Faculty added successfully');
      }
      setShowModal(false);
      setEditingFaculty(null);
      setFormData({ name: '', description: '', dean: '' });
      fetchFaculties();
    } catch (error) {
      console.error('Error saving faculty:', error);
      toast.error('Failed to save faculty');
    }
  };

  const handleEdit = (faculty: any) => {
    setEditingFaculty(faculty);
    setFormData({
      name: faculty.name,
      description: faculty.description || '',
      dean: faculty.dean || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this faculty?')) return;

    try {
      await deleteDoc(doc(db, 'faculties', id));
      toast.success('Faculty deleted successfully');
      fetchFaculties();
    } catch (error) {
      console.error('Error deleting faculty:', error);
      toast.error('Failed to delete faculty');
    }
  };

  const handleAdd = () => {
    setEditingFaculty(null);
    setFormData({ name: '', description: '', dean: '' });
    setShowModal(true);
  };

  return (
    <DashboardLayout title="Institute Portal" menuItems={menuItems}>
      <div>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl text-gray-900">Manage Faculties</h1>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-5 h-5" />
            Add Faculty
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {faculties.length === 0 ? (
              <div className="col-span-full text-center py-12 bg-white rounded-lg shadow-sm">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No faculties added yet</p>
                <button
                  onClick={handleAdd}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Your First Faculty
                </button>
              </div>
            ) : (
              faculties.map((faculty) => (
                <div key={faculty.id} className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-xl text-gray-900 mb-2">{faculty.name}</h3>
                  {faculty.dean && (
                    <p className="text-sm text-gray-600 mb-2">Dean: {faculty.dean}</p>
                  )}
                  {faculty.description && (
                    <p className="text-sm text-gray-600 mb-4">{faculty.description}</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(faculty)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(faculty.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-2xl text-gray-900 mb-4">
                {editingFaculty ? 'Edit Faculty' : 'Add Faculty'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Faculty Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Dean (Optional)</label>
                  <input
                    type="text"
                    value={formData.dean}
                    onChange={(e) => setFormData({ ...formData, dean: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Description (Optional)</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {editingFaculty ? 'Update' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingFaculty(null);
                      setFormData({ name: '', description: '', dean: '' });
                    }}
                    className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
