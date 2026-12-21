import { firebaseOptions } from './firebase/config';
import { createLocalRepositories } from './local/localRepositories';
import type { Repositories } from './repositories';

/**
 * Elige el adaptador de datos: Firebase si hay configuración en `.env`,
 * si no, AsyncStorage en el propio teléfono. Las pantallas no saben cuál se usa.
 */
export async function createRepositories(): Promise<Repositories> {
  const options = firebaseOptions();
  if (!options) return createLocalRepositories();

  const { createFirestoreRepositories } = await import('./firebase/firestoreRepositories');
  return createFirestoreRepositories(options);
}
