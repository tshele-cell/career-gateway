import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { sendEmailVerification } from 'firebase/auth';
import { toast } from 'sonner@2.0.3';
import { Mail, RefreshCw } from 'lucide-react';

export default function EmailVerification() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    } else if (currentUser.emailVerified) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  async function handleResendVerification() {
    if (!currentUser) return;

    setResending(true);
    try {
      await sendEmailVerification(currentUser);
      toast.success('Verification email sent! Please check your inbox.');
    } catch (error: any) {
      if (error.code === 'auth/too-many-requests') {
        toast.error('Too many requests. Please try again later.');
      } else {
        toast.error('Failed to send verification email');
      }
    } finally {
      setResending(false);
    }
  }

  async function handleCheckVerification() {
    if (!currentUser) return;

    setChecking(true);
    try {
      await currentUser.reload();
      if (currentUser.emailVerified) {
        toast.success('Email verified successfully!');
        navigate('/dashboard');
      } else {
        toast.info('Email not verified yet. Please check your inbox.');
      }
    } catch (error) {
      toast.error('Failed to check verification status');
    } finally {
      setChecking(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      toast.error('Failed to logout');
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <Mail className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl text-gray-900 mb-2">Verify Your Email</h1>
          <p className="text-gray-600 mb-6">
            We've sent a verification email to{' '}
            <span className="text-blue-600">{currentUser?.email}</span>
          </p>
          <p className="text-gray-600 mb-8">
            Please click the link in the email to verify your account. After verifying, click the button below to continue.
          </p>

          <div className="space-y-3">
            <button
              onClick={handleCheckVerification}
              disabled={checking}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {checking && <RefreshCw className="w-5 h-5 animate-spin" />}
              {checking ? 'Checking...' : 'I have verified my email'}
            </button>

            <button
              onClick={handleResendVerification}
              disabled={resending}
              className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {resending ? 'Sending...' : 'Resend verification email'}
            </button>

            <button
              onClick={handleLogout}
              className="w-full px-4 py-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
