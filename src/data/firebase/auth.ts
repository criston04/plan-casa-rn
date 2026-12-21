import type { FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

/** En web Firebase guarda la sesión en IndexedDB por su cuenta. */
export function createAuth(app: FirebaseApp): Auth {
  return getAuth(app);
}
