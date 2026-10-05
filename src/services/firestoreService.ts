import { 
  doc, 
  getDoc, 
  setDoc, 
  addDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp,
  orderBy
} from 'firebase/firestore';
import { db, isLiveFirebaseConfigured } from '../config/firebase';
import { UserProfile, MedicalApplication } from '../types';

const MOCK_USERS_KEY = 'dav_mock_users_v1';
const MOCK_APPS_KEY = 'dav_mock_medical_applications_v1';

// Local storage helpers for mock mode testing
const getMockUsers = (): Record<string, UserProfile> => {
  try {
    return JSON.parse(localStorage.getItem(MOCK_USERS_KEY) || '{}');
  } catch {
    return {};
  }
};

const saveMockUser = (user: UserProfile) => {
  const users = getMockUsers();
  users[user.uid] = user;
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
};

const getMockApplications = (): MedicalApplication[] => {
  try {
    return JSON.parse(localStorage.getItem(MOCK_APPS_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveMockApplications = (apps: MedicalApplication[]) => {
  localStorage.setItem(MOCK_APPS_KEY, JSON.stringify(apps));
};

// USER PROFILE SERVICES
export const createUserProfileInFirestore = async (
  uid: string, 
  profileData: Omit<UserProfile, 'uid' | 'createdAt'>
): Promise<UserProfile> => {
  const profile: UserProfile = {
    uid,
    ...profileData,
    createdAt: new Date().toISOString()
  };

  if (isLiveFirebaseConfigured) {
    try {
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, {
        ...profileData,
        createdAt: serverTimestamp()
      });
      return profile;
    } catch (error) {
      console.warn('Firestore write user profile warning, fallback to local storage:', error);
      saveMockUser(profile);
      return profile;
    }
  } else {
    saveMockUser(profile);
    return profile;
  }
};

export const getUserProfileFromFirestore = async (uid: string): Promise<UserProfile | null> => {
  if (isLiveFirebaseConfigured) {
    try {
      const userRef = doc(db, 'users', uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        return {
          uid: snap.id,
          registrationNumber: data.registrationNumber,
          email: data.email,
          role: data.role as 'student' | 'admin',
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt
        };
      }
    } catch (error) {
      console.warn('Firestore get user profile error:', error);
    }
  }
  
  const mockUsers = getMockUsers();
  return mockUsers[uid] || null;
};

// MEDICAL APPLICATION SERVICES

export const createMedicalApplication = async (
  appData: Omit<MedicalApplication, 'id' | 'createdAt'>
): Promise<MedicalApplication> => {
  if (isLiveFirebaseConfigured) {
    try {
      const docRef = await addDoc(collection(db, 'medicalApplications'), {
        ...appData,
        createdAt: serverTimestamp()
      });
      return {
        id: docRef.id,
        ...appData,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.warn('Firestore add application warning, fallback to local store:', error);
    }
  }

  // Local storage fallback
  const mockApps = getMockApplications();
  const newApp: MedicalApplication = {
    id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    ...appData,
    createdAt: new Date().toISOString()
  };
  mockApps.unshift(newApp);
  saveMockApplications(mockApps);
  return newApp;
};

export const getStudentApplications = async (studentUid: string): Promise<MedicalApplication[]> => {
  if (isLiveFirebaseConfigured) {
    try {
      const q = query(
        collection(db, 'medicalApplications'),
        where('studentUid', '==', studentUid)
      );
      const querySnap = await getDocs(q);
      const apps: MedicalApplication[] = [];
      querySnap.forEach((docSnap) => {
        const d = docSnap.data();
        apps.push({
          id: docSnap.id,
          studentUid: d.studentUid,
          registrationNumber: d.registrationNumber,
          studentName: d.studentName,
          programme: d.programme,
          semester: d.semester,
          medicalStartDate: d.medicalStartDate,
          medicalEndDate: d.medicalEndDate,
          doctorName: d.doctorName,
          hospitalName: d.hospitalName,
          diseaseName: d.diseaseName,
          medicalProofUrl: d.medicalProofUrl,
          cloudinaryPublicId: d.cloudinaryPublicId,
          applicationLetter: d.applicationLetter,
          createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : (d.createdAt || new Date().toISOString())
        });
      });
      // Sort client-side by date descending
      return apps.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      console.warn('Firestore get student apps error, loading mock:', error);
    }
  }

  const mockApps = getMockApplications();
  return mockApps
    .filter(a => a.studentUid === studentUid)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getAllMedicalApplicationsForAdmin = async (): Promise<MedicalApplication[]> => {
  if (isLiveFirebaseConfigured) {
    try {
      const querySnap = await getDocs(collection(db, 'medicalApplications'));
      const apps: MedicalApplication[] = [];
      querySnap.forEach((docSnap) => {
        const d = docSnap.data();
        apps.push({
          id: docSnap.id,
          studentUid: d.studentUid,
          registrationNumber: d.registrationNumber,
          studentName: d.studentName,
          programme: d.programme,
          semester: d.semester,
          medicalStartDate: d.medicalStartDate,
          medicalEndDate: d.medicalEndDate,
          doctorName: d.doctorName,
          hospitalName: d.hospitalName,
          diseaseName: d.diseaseName,
          medicalProofUrl: d.medicalProofUrl,
          cloudinaryPublicId: d.cloudinaryPublicId,
          applicationLetter: d.applicationLetter,
          createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : (d.createdAt || new Date().toISOString())
        });
      });
      return apps.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      console.warn('Firestore get all apps for admin error:', error);
    }
  }

  const mockApps = getMockApplications();
  return mockApps.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const updateMedicalApplicationInFirestore = async (
  id: string,
  updatedData: Partial<Omit<MedicalApplication, 'id' | 'createdAt' | 'studentUid'>>
): Promise<void> => {
  if (isLiveFirebaseConfigured) {
    try {
      const docRef = doc(db, 'medicalApplications', id);
      await updateDoc(docRef, updatedData);
      return;
    } catch (error) {
      console.warn('Firestore update app error:', error);
    }
  }

  // Fallback local update
  const mockApps = getMockApplications();
  const idx = mockApps.findIndex(a => a.id === id);
  if (idx !== -1) {
    mockApps[idx] = { ...mockApps[idx], ...updatedData };
    saveMockApplications(mockApps);
  }
};

export const deleteMedicalApplicationFromFirestore = async (id: string): Promise<void> => {
  if (isLiveFirebaseConfigured) {
    try {
      const docRef = doc(db, 'medicalApplications', id);
      await deleteDoc(docRef);
      return;
    } catch (error) {
      console.warn('Firestore delete app error:', error);
    }
  }

  // Fallback local delete
  const mockApps = getMockApplications();
  const filtered = mockApps.filter(a => a.id !== id);
  saveMockApplications(filtered);
};
