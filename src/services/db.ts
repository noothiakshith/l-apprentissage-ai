import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, onSnapshot, serverTimestamp, getDocFromServer } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { UserProfile, QuizAttempt, ModuleContent } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const docRef = doc(db, 'users', uid);
  try {
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() as UserProfile : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    return null;
  }
};

export const createUserProfile = async (user: Partial<UserProfile>) => {
  if (!user.uid) return;
  const docRef = doc(db, 'users', user.uid);
  const initialProfile: UserProfile = {
    uid: user.uid,
    email: user.email || '',
    displayName: user.displayName || '',
    photoURL: user.photoURL || '',
    currentModule: 1,
    completedModules: [],
    scores: {
      grammar: 0,
      vocabulary: 0,
      listening: 0,
      speaking: 0,
      writing: 0
    },
    weakAreas: [],
    lastActive: new Date().toISOString(),
    ...user
  };
  try {
    await setDoc(docRef, initialProfile);
    return initialProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}`);
  }
};

export const updateProgress = async (uid: string, data: Partial<UserProfile>) => {
  const docRef = doc(db, 'users', uid);
  try {
    await updateDoc(docRef, { ...data, lastActive: new Date().toISOString() });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
};

export const saveQuizAttempt = async (attempt: QuizAttempt) => {
  const colRef = collection(db, 'quizAttempts');
  try {
    await setDoc(doc(colRef), attempt);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'quizAttempts');
  }
};

export const getModule = async (moduleId: number, uid?: string): Promise<ModuleContent | null> => {
  // First check personalized modules if moduleId > 5
  if (moduleId > 5 && uid) {
    const docRef = doc(db, 'userModules', uid, 'personalized', moduleId.toString());
    try {
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) return docSnap.data() as ModuleContent;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `userModules/${uid}/personalized/${moduleId}`);
    }
  }

  // Then check fixed modules
  const docRef = doc(db, 'modules', moduleId.toString());
  try {
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() as ModuleContent : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `modules/${moduleId}`);
    return null;
  }
};

export const savePersonalizedModule = async (uid: string, module: ModuleContent) => {
  const docRef = doc(db, 'userModules', uid, 'personalized', module.id.toString());
  try {
    await setDoc(docRef, module);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `userModules/${uid}/personalized/${module.id}`);
  }
};

// Test connection as required
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
  }
}
testConnection();
