import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';
import { Upload } from 'lucide-react';

export default function StudentProfile() {
  const { currentUser, userProfile, refreshUserProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: userProfile?.firstName || '',
    lastName: userProfile?.lastName || '',
    phone: userProfile?.phone || '',
    address: userProfile?.address || '',
    dateOfBirth: userProfile?.dateOfBirth || '',
    gender: userProfile?.gender || '',
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await updateDoc(doc(db, 'students', currentUser!.uid), formData);
      toast.success('Profile updated successfully');
      await refreshUserProfile();
      setEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, type: string) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const storageRef = ref(storage, `students/${currentUser!.uid}/${type}/${file.name}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      const updateData: any = {};
      if (type === 'transcript') {
        updateData.transcript = downloadURL;
        updateData.transcriptName = file.name;
      } else if (type === 'certificates') {
        const certificates = userProfile?.certificates || [];
        updateData.certificates = [...certificates, { name: file.name, url: downloadURL }];
      }

      await updateDoc(doc(db, 'students', currentUser!.uid), updateData);
      toast.success(`${type === 'transcript' ? 'Transcript' : 'Certificate'} uploaded successfully`);
      await refreshUserProfile();
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl text-gray-900 mb-8">Student Profile</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">Personal Information</h2>
          
          {editing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Address</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Name</label>
                <p className="text-gray-900">{userProfile?.firstName} {userProfile?.lastName}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Email</label>
                <p className="text-gray-900">{userProfile?.email}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Phone</label>
                <p className="text-gray-900">{userProfile?.phone || 'Not set'}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Date of Birth</label>
                <p className="text-gray-900">{userProfile?.dateOfBirth || 'Not set'}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Gender</label>
                <p className="text-gray-900">{userProfile?.gender || 'Not set'}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Address</label>
                <p className="text-gray-900">{userProfile?.address || 'Not set'}</p>
              </div>

              <button
                onClick={() => setEditing(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Edit Profile
              </button>
            </div>
          )}
        </div>

        {/* Documents */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl text-gray-900 mb-4">Documents</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm text-gray-700 mb-2">Academic Transcript</label>
              {userProfile?.transcript ? (
                <div className="flex items-center gap-2">
                  <a
                    href={userProfile.transcript}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    {userProfile.transcriptName || 'View Transcript'}
                  </a>
                </div>
              ) : (
                <p className="text-gray-600 mb-2">No transcript uploaded</p>
              )}
              <label className="inline-block px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">
                <Upload className="w-4 h-4 inline mr-2" />
                {uploading ? 'Uploading...' : 'Upload Transcript'}
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, 'transcript')}
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">Certificates</label>
              {userProfile?.certificates && userProfile.certificates.length > 0 ? (
                <ul className="space-y-2 mb-2">
                  {userProfile.certificates.map((cert: any, index: number) => (
                    <li key={index}>
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700"
                      >
                        {cert.name}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-600 mb-2">No certificates uploaded</p>
              )}
              <label className="inline-block px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">
                <Upload className="w-4 h-4 inline mr-2" />
                {uploading ? 'Uploading...' : 'Add Certificate'}
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, 'certificates')}
                  accept=".pdf,.doc,.docx,.jpg,.png"
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
