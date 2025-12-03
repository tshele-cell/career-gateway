import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

interface AuthContextType {
  currentUser: User | null;
  userRole: string | null;
  userProfile: any;
  loading: boolean;
  signup: (email: string, password: string, userData: any) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function signup(email: string, password: string, userData: any) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Send email verification
    await sendEmailVerification(user);

    // Create user profile in Firestore
    const userDoc = {
      uid: user.uid,
      email: user.email,
      role: userData.role,
      createdAt: new Date().toISOString(),
      status: userData.role === 'company' ? 'pending' : 'active',
      ...userData,
    };

    await setDoc(doc(db, 'users', user.uid), userDoc);

    // Create role-specific profile
    if (userData.role === 'institute') {
      await setDoc(doc(db, 'institutions', user.uid), {
        uid: user.uid,
        name: userData.institutionName,
        email: user.email,
        description: userData.description || '',
        location: userData.location || '',
        createdAt: new Date().toISOString(),
        status: 'active',
      });
    } else if (userData.role === 'student') {
      await setDoc(doc(db, 'students', user.uid), {
        uid: user.uid,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: user.email,
        phone: userData.phone || '',
        dateOfBirth: userData.dateOfBirth || '',
        gender: userData.gender || '',
        address: userData.address || '',
        qualifications: userData.qualifications || [],
        applications: [],
        admissions: [],
        createdAt: new Date().toISOString(),
      });
    } else if (userData.role === 'company') {
      await setDoc(doc(db, 'companies', user.uid), {
        uid: user.uid,
        companyName: userData.companyName,
        email: user.email,
        industry: userData.industry || '',
        description: userData.description || '',
        location: userData.location || '',
        website: userData.website || '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    }
  }

  async function login(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function logout() {
    await signOut(auth);
    setUserRole(null);
    setUserProfile(null);
  }

  async function fetchUserProfile(uid: string) {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      const userData = userDoc.data();
      setUserRole(userData.role);

      // Fetch role-specific profile
      let profileData = userData;
      if (userData.role === 'institute') {
        const instituteDoc = await getDoc(doc(db, 'institutions', uid));
        if (instituteDoc.exists()) {
          profileData = { ...userData, ...instituteDoc.data() };
        }
      } else if (userData.role === 'student') {
        const studentDoc = await getDoc(doc(db, 'students', uid));
        if (studentDoc.exists()) {
          profileData = { ...userData, ...studentDoc.data() };
        }
      } else if (userData.role === 'company') {
        const companyDoc = await getDoc(doc(db, 'companies', uid));
        if (companyDoc.exists()) {
          profileData = { ...userData, ...companyDoc.data() };
        }
      }

      setUserProfile(profileData);
    }
  }

  async function refreshUserProfile() {
    if (currentUser) {
      await fetchUserProfile(currentUser.uid);
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await fetchUserProfile(user.uid);
      } else {
        setUserRole(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    userProfile,
    loading,
    signup,
    login,
    logout,
    refreshUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
