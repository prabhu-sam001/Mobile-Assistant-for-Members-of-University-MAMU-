import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { StudentUser } from '../types/auth';

interface AuthContextType {
  user: User | null;
  profile: StudentUser | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  updateStudentProfile: (updates: Partial<StudentUser>) => Promise<void>;
  logout: () => Promise<void>;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
  updateStudentProfile: async () => {},
  logout: async () => {},
  isLoggedIn: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = async (uid: string, fallbackUser?: User | null) => {
    try {
      const userDocRef = doc(db, 'users', uid);
      const snapshot = await getDoc(userDocRef);

      if (snapshot.exists()) {
        const data = snapshot.data() as StudentUser;
        setProfile(data);
        return;
      }

      // If document doesn't exist yet, synthesize a default profile
      const fallbackProfile: StudentUser = {
        uid,
        fullName: fallbackUser?.displayName || 'Student',
        email: fallbackUser?.email || '',
        usn: 'NOT_SET',
        role: 'student',
        skillsTeach: [],
        skillsLearn: [],
      };
      setProfile(fallbackProfile);
    } catch (error) {
      console.warn('Error fetching student profile from Firestore:', error);
      // Fallback in case of network or permissions issues
      if (fallbackUser) {
        setProfile({
          uid: fallbackUser.uid,
          fullName: fallbackUser.displayName || 'Campus Student',
          email: fallbackUser.email || '',
          usn: 'STUDENT',
          role: 'student',
          skillsTeach: [],
          skillsLearn: [],
        });
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchProfile(currentUser.uid, currentUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.uid, user);
    }
  };

  const updateStudentProfile = async (updates: Partial<StudentUser>) => {
    if (!user) return;
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(
        userDocRef,
        {
          ...updates,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setProfile((prev) => (prev ? { ...prev, ...updates } : null));
    } catch (error) {
      console.error('Failed to update student profile:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        refreshProfile,
        updateStudentProfile,
        logout,
        isLoggedIn: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
