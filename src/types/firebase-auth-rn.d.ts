import type { Persistence } from 'firebase/auth';

/**
 * Firebase exporta getReactNativePersistence solo en su build de React Native,
 * pero TypeScript resuelve los tipos de la build web. Esta declaración lo hace visible.
 */
declare module 'firebase/auth' {
  interface ReactNativeAsyncStorage {
    setItem(key: string, value: string): Promise<void>;
    getItem(key: string): Promise<string | null>;
    removeItem(key: string): Promise<void>;
  }
  export function getReactNativePersistence(storage: ReactNativeAsyncStorage): Persistence;
}
