import { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { toast } from 'sonner@2.0.3';
import { Check, X, Trash2 } from 'lucide-react';

interface Company {
  id: string;
  companyName: string;
  email: string;
  industry: string;
  location: string;
  status: string;
}

export default function ManageCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'active' | 'suspended'>('all');

  useEffect(() => {
    loadCompanies();
  }, []);

  async function loadCompanies() {
    try {
      const snapshot = await getDocs(collection(db, 'companies'));
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Company[];
      setCompanies(data);
    } catch (error) {
      console.error('Error loading companies:', error);
      toast.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(id: string) {
    try {
      await updateDoc(doc(db, 'companies', id), { status: 'active' });
      await updateDoc(doc(db, 'users', id), { status: 'active' });
      toast.success('Company approved successfully');
      loadCompanies();
    } catch (error) {
      console.error('Error approving company:', error);
      toast.error('Failed to approve company');
    }
  }

  async function handleSuspend(id: string) {
    try {
      await updateDoc(doc(db, 'companies', id), { status: 'suspended' });
      await updateDoc(doc(db, 'users', id), { status: 'suspended' });
      toast.success('Company suspended successfully');
      loadCompanies();
    } catch (error) {
      console.error('Error suspending company:', error);
      toast.error('Failed to suspend company');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this company?')) return;

    try {
      await deleteDoc(doc(db, 'companies', id));
      await deleteDoc(doc(db, 'users', id));
      toast.success('Company deleted successfully');
      loadCompanies();
    } catch (error) {
      console.error('Error deleting company:', error);
      toast.error('Failed to delete company');
    }
  }

  const filteredCompanies = companies.filter((company) => {
    if (filter === 'all') return true;
    return company.status === filter;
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
      <h1 className="text-3xl text-gray-900 mb-8">Manage Companies</h1>

      <div className="mb-6 flex gap-2">
        {['all', 'pending', 'active', 'suspended'].map((f) => (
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
              <th className="px-6 py-3 text-left text-gray-700">Company Name</th>
              <th className="px-6 py-3 text-left text-gray-700">Email</th>
              <th className="px-6 py-3 text-left text-gray-700">Industry</th>
              <th className="px-6 py-3 text-left text-gray-700">Status</th>
              <th className="px-6 py-3 text-left text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredCompanies.map((company) => (
              <tr key={company.id}>
                <td className="px-6 py-4 text-gray-900">{company.companyName}</td>
                <td className="px-6 py-4 text-gray-600">{company.email}</td>
                <td className="px-6 py-4 text-gray-600">{company.industry}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 rounded-full text-sm ${
                      company.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : company.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {company.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {company.status === 'pending' && (
                      <button
                        onClick={() => handleApprove(company.id)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Approve"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    {company.status === 'active' && (
                      <button
                        onClick={() => handleSuspend(company.id)}
                        className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                        title="Suspend"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    {company.status === 'suspended' && (
                      <button
                        onClick={() => handleApprove(company.id)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Activate"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(company.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
