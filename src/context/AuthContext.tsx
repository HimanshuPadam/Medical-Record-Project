import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { auth, isLiveFirebaseConfigured } from '../config/firebase';
import { 
  createUserProfileInFirestore, 
  getUserProfileFromFirestore 
} from '../services/firestoreService';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  registerStudent: (registrationNumber: string, password: string) => Promise<void>;
  loginStudent: (registrationNumber: string, password: string) => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to convert registration number to deterministic email
export const deriveInternalEmail = (regNo: string): string => {
  const clean = regNo.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  return `${clean}@dav-medical.local`;
};

const MOCK_CURRENT_USER_KEY = 'dav_mock_auth_user_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync auth state
  useEffect(() => {
    if (isLiveFirebaseConfigured) {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        setCurrentUser(user);
        if (user) {
          try {
            const profile = await getUserProfileFromFirestore(user.uid);
            setUserProfile(profile);
          } catch (err) {
            console.error('Error fetching user profile:', err);
            setUserProfile(null);
          }
        } else {
          setUserProfile(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Mock auth initialization from localStorage
      try {
        const storedMock = localStorage.getItem(MOCK_CURRENT_USER_KEY);
        if (storedMock) {
          const parsed: UserProfile = JSON.parse(storedMock);
          setUserProfile(parsed);
          setCurrentUser({ uid: parsed.uid, email: parsed.email || `${parsed.registrationNumber}@dav-medical.local` } as User);
        }
      } catch (e) {
        console.error('Error restoring mock user:', e);
      }
      setLoading(false);
    }
  }, []);

  const registerStudent = async (registrationNumber: string, password: string): Promise<void> => {
    const cleanRegNo = registrationNumber.trim().toUpperCase();
    if (!cleanRegNo) {
      throw new Error('Registration number is required.');
    }

    const internalEmail = deriveInternalEmail(cleanRegNo);

    if (isLiveFirebaseConfigured) {
      try {
        const userCred = await createUserWithEmailAndPassword(auth, internalEmail, password);
        const profile = await createUserProfileInFirestore(userCred.user.uid, {
          registrationNumber: cleanRegNo,
          role: 'student'
        });
        setUserProfile(profile);
      } catch (error: any) {
        console.error('Student registration error:', error);
        if (error.code === 'auth/email-already-in-use') {
          throw new Error(`Registration Number "${cleanRegNo}" is already registered. Please login instead.`);
        } else if (error.code === 'auth/weak-password') {
          throw new Error('Password should be at least 6 characters long.');
        }
        throw new Error(error.message || 'Registration failed. Please check your credentials.');
      }
    } else {
      // Mock registration
      const mockUid = `std_${cleanRegNo}_${Date.now()}`;
      const profile: UserProfile = {
        uid: mockUid,
        registrationNumber: cleanRegNo,
        role: 'student',
        createdAt: new Date().toISOString()
      };
      await createUserProfileInFirestore(mockUid, { registrationNumber: cleanRegNo, role: 'student' });
      localStorage.setItem(MOCK_CURRENT_USER_KEY, JSON.stringify(profile));
      setUserProfile(profile);
      setCurrentUser({ uid: mockUid, email: internalEmail } as User);
    }
  };

  const loginStudent = async (registrationNumber: string, password: string): Promise<void> => {
    const cleanRegNo = registrationNumber.trim().toUpperCase();
    if (!cleanRegNo) {
      throw new Error('Please enter your Registration Number.');
    }

    const internalEmail = deriveInternalEmail(cleanRegNo);

    if (isLiveFirebaseConfigured) {
      try {
        const userCred = await signInWithEmailAndPassword(auth, internalEmail, password);
        const profile = await getUserProfileFromFirestore(userCred.user.uid);
        
        if (!profile || profile.role !== 'student') {
          await firebaseSignOut(auth);
          throw new Error('Account error: Student profile not found.');
        }
        setUserProfile(profile);
      } catch (error: any) {
        console.error('Student login error:', error);
        if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
          throw new Error('Invalid Registration Number or Password.');
        }
        throw new Error('Login failed. Please verify your Registration Number and Password.');
      }
    } else {
      // Mock login
      const mockUid = `std_${cleanRegNo}`;
      const profile: UserProfile = {
        uid: mockUid,
        registrationNumber: cleanRegNo,
        role: 'student',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(MOCK_CURRENT_USER_KEY, JSON.stringify(profile));
      setUserProfile(profile);
      setCurrentUser({ uid: mockUid, email: internalEmail } as User);
    }
  };

  const loginAdmin = async (email: string, password: string): Promise<void> => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      throw new Error('Please enter your admin email address.');
    }

    if (isLiveFirebaseConfigured) {
      try {
        const userCred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const profile = await getUserProfileFromFirestore(userCred.user.uid);

        if (!profile || profile.role !== 'admin') {
          await firebaseSignOut(auth);
          throw new Error('Access Denied: You do not have administrator permissions.');
        }
        setUserProfile(profile);
      } catch (error: any) {
        console.error('Admin login error:', error);
        throw new Error('Invalid Admin email or password.');
      }
    } else {
      // Mock admin login
      const mockUid = `admin_${Date.now()}`;
      const profile: UserProfile = {
        uid: mockUid,
        email: cleanEmail,
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      await createUserProfileInFirestore(mockUid, { email: cleanEmail, role: 'admin' });
      localStorage.setItem(MOCK_CURRENT_USER_KEY, JSON.stringify(profile));
      setUserProfile(profile);
      setCurrentUser({ uid: mockUid, email: cleanEmail } as User);
    }
  };

  const logout = async (): Promise<void> => {
    if (isLiveFirebaseConfigured) {
      await firebaseSignOut(auth);
    }
    localStorage.removeItem(MOCK_CURRENT_USER_KEY);
    setCurrentUser(null);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        registerStudent,
        loginStudent,
        loginAdmin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
