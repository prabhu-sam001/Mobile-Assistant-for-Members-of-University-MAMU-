import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { StudentUser } from '../types/auth';

/**
 * Format Firebase Auth errors into clear, friendly messages for students
 */
export function getFriendlyAuthErrorMessage(errorCode: string): string {
  if (errorCode && errorCode.toLowerCase().includes('api-key')) {
    return 'Invalid Firebase API Key. Please verify the Web API Key in your Firebase Console (Project Settings > General > Web API Key) and update src/services/firebase.ts.';
  }

  switch (errorCode) {
    case 'auth/api-key-not-valid':
    case 'auth/invalid-api-key':
      return 'Invalid Firebase API Key. Please verify the Web API Key in your Firebase Console (Project Settings > General > Web API Key) and update src/services/firebase.ts.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Please log in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid college email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please double check and try again.';
    case 'auth/weak-password':
      return 'Password is too short. Please use at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many login attempts. Please wait a few moments before trying again.';
    case 'auth/network-request-failed':
      return 'Network connection issue. Please check your internet connection.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact campus admin.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Console (Authentication > Sign-in method).';
    default:
      return 'Authentication failed. Please verify your details and try again.';
  }
}

/**
 * Register a new student with Firebase Auth and Firestore user profile
 */
export async function registerStudent(
  fullName: string,
  email: string,
  usn: string,
  password: string
): Promise<StudentUser> {
  const cleanName = fullName.trim();
  const cleanEmail = email.trim().toLowerCase();
  const cleanUsn = usn.trim().toUpperCase();

  const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  const user = userCredential.user;

  // Set displayName in Firebase Auth
  await updateProfile(user, { displayName: cleanName });

  // Create student profile in Firestore
  const studentProfile: StudentUser = {
    uid: user.uid,
    fullName: cleanName,
    email: cleanEmail,
    usn: cleanUsn,
    role: 'student',
    skillsTeach: [],
    skillsLearn: [],
    bio: 'Campus student ready to collaborate!',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'users', user.uid), studentProfile);
  return studentProfile;
}

/**
 * Log in student with email and password
 */
export async function loginStudent(email: string, password: string) {
  const cleanEmail = email.trim().toLowerCase();
  return await signInWithEmailAndPassword(auth, cleanEmail, password);
}

/**
 * Send password reset email
 */
export async function resetStudentPassword(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error('Please enter your registered college email.');
  }
  await sendPasswordResetEmail(auth, cleanEmail);
}

/**
 * Sign out current student
 */
export async function logoutStudent(): Promise<void> {
  await signOut(auth);
}

/**
 * Get student profile by UID
 */
export async function getStudentProfile(uid: string): Promise<StudentUser | null> {
  const docSnap = await getDoc(doc(db, 'users', uid));
  if (docSnap.exists()) {
    return docSnap.data() as StudentUser;
  }
  return null;
}
