import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { signInAnonymously, type Auth } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  setDoc,
  where,
  type Firestore,
} from 'firebase/firestore';

import type { Meal, Profile, WeightEntry } from '../../domain/types';
import type { MealRepository, ProfileRepository, Repositories, WeightRepository } from '../repositories';
import { createAuth } from './auth';

/** Cada usuario solo ve sus datos: users/{uid}/... (ver firestore.rules). */
async function currentUid(auth: Auth): Promise<string> {
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser.uid;
  const credential = await signInAnonymously(auth);
  return credential.user.uid;
}

function firestoreProfileRepository(db: Firestore, uid: string): ProfileRepository {
  const ref = doc(db, 'users', uid);
  return {
    get: async () => {
      const snapshot = await getDoc(ref);
      return (snapshot.get('profile') as Profile | undefined) ?? null;
    },
    save: (profile) => setDoc(ref, { profile }, { merge: true }),
  };
}

function firestoreWeightRepository(db: Firestore, uid: string): WeightRepository {
  const weights = collection(db, 'users', uid, 'weights');
  return {
    list: async () => {
      const snapshot = await getDocs(query(weights, orderBy('date')));
      return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as WeightEntry);
    },
    add: async (entry) => {
      const ref = await addDoc(weights, entry);
      return { id: ref.id, ...entry };
    },
    remove: (id) => deleteDoc(doc(weights, id)),
  };
}

function firestoreMealRepository(db: Firestore, uid: string): MealRepository {
  const meals = collection(db, 'users', uid, 'meals');
  return {
    listByDate: async (date) => {
      const snapshot = await getDocs(query(meals, where('date', '==', date)));
      return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Meal);
    },
    add: async (meal) => {
      const ref = await addDoc(meals, meal);
      return { id: ref.id, ...meal };
    },
    remove: (id) => deleteDoc(doc(meals, id)),
  };
}

export async function createFirestoreRepositories(options: FirebaseOptions): Promise<Repositories> {
  const app = initializeApp(options);
  const db = getFirestore(app);
  const uid = await currentUid(createAuth(app));
  return {
    kind: 'firebase',
    profile: firestoreProfileRepository(db, uid),
    weights: firestoreWeightRepository(db, uid),
    meals: firestoreMealRepository(db, uid),
  };
}
