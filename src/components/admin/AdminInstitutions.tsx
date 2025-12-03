import DashboardLayout from '../shared/DashboardLayout';
import { LayoutDashboard, Building2, Briefcase, FileText, Plus, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { toast } from 'sonner@2.0.3';

export default function AdminInstitutions() {
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedInstitution, setSelectedInstitution] = useState<any>(null);
  const [formData, setFormData] = useState({
    institutionName: '',
    email: '',
    phone: '',
    address: '',
    description: ''
  });

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { path: '/admin/institutions', label: 'Institutions', icon: <Building2 className="w-5 h-5" /> },
    { path: '/admin/companies', label: 'Companies', icon: <Briefcase className="w-5 h-5" /> },
    { path: '/admin/reports', label: 'Reports', icon: <FileText className="w-5 h-5" /> }
  ];

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const fetchInstitutions = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'institutes'));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setInstitutions(data);
    } catch (error) {
      console.error('Error fetching institutions:', error);
      toast.error('Failed to load institutions');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await updateDoc(doc(db, 'institutes', id), { status: 'active' });
      await updateDoc(doc(db, 'users', id), { status: 'active' });
      toast.success('Institution approved successfully');
      fetchInstitutions();
    } catch (error) {
      console.error('Error approving institution:', error);
      toast.error('Failed to approve institution');
    }
  };

  const handleSuspend = async (id: string) => {
    try {
      await updateDoc(doc(db, 'institutes', id), { status: 'suspended' });
      await updateDoc(doc(db, 'users', id), { status: 'suspended' });
      toast.success('Institution suspended successfully');
      fetchInstitutions();
    } catch (error) {
      console.error('Error suspending institution:', error);
      toast.error('Failed to suspend institution');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this institution? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'institutes', id));
      await deleteDoc(doc(db, 'users', id));
      toast.success('Institution deleted successfully');
      fetchInstitutions();
    } catch (error) {
      console.error('Error deleting institution:', error);
      toast.error('Failed to delete institution');
    }
  };

  const handleEdit = (institution: any) => {
    setSelectedInstitution(institution);
    setFormData({
      institutionName: institution.institutionName || '',
      email: institution.email || '',
      phone: institution.phone || '',
      address: institution.address || '',
      description: institution.description || ''
    });
    setShowEditModal(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInstitution) return;

    try {
      await updateDoc(doc(db, 'institutes', selectedInstitution.id), formData);
      await updateDoc(doc(db, 'users', selectedInstitution.id), {
        institutionName: formData.institutionName,
        phone: formData.phone
      });
      toast.success('Institution updated successfully');
      setShowEditModal(false);
      fetchInstitutions();
    } catch (error) {
      console.error('Error updating institution:', error);
      toast.error('Failed to update institution');
    }
  };

  return (
    <DashboardLayout title="Admin Panel" menuItems={menuItems}>
      <div>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl text-gray-900">Manage Institutions</h1>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                      Institution
                    </th>
                    <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {institutions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No institutions found
                      </td>
                    </tr>
                  ) : (
                    institutions.map((institution) => (
                      <tr key={institution.id}>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{institution.institutionName}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600">{institution.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600">{institution.phone}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                            institution.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : institution.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {institution.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {institution.status === 'pending' && (
                              <button
                                onClick={() => handleApprove(institution.id)}
                                className="p-1 text-green-600 hover:bg-green-50 rounded"
                                title="Approve"
                              >
                                <CheckCircle className="w-5 h-5" />
                              </button>
                            )}
                            {institution.status === 'active' && (
                              <button
                                onClick={() => handleSuspend(institution.id)}
                                className="p-1 text-orange-600 hover:bg-orange-50 rounded"
                                title="Suspend"
                              >
                                <XCircle className="w-5 h-5" />
                              </button>
                            )}
                            <button
                              onClick={() => handleEdit(institution)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="Edit"
                            >
                              <Edit className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(institution.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Delete"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-2xl text-gray-900 mb-4">Edit Institution</h2>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Institution Name</label>
                  <input
                    type="text"
                    value={formData.institutionName}
                    onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Description</label>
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
                    Update
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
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
