import { useEffect, useState } from 'react';
import { useAuth } from './auth';
import { useRouter } from 'next/navigation';

/**
 * Hook that ensures auth is initialized before allowing page access
 * Prevents redirect-before-load issues
 */
export function useAuthInit() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAuth();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    console.log('useAuthInit - isInitialized:', isInitialized, 'isAuthenticated:', isAuthenticated);

    // Wait for auth to be initialized from localStorage
    if (!isInitialized) {
      console.log('Waiting for auth initialization...');
      return;
    }

    // Once initialized, check authentication
    if (!isAuthenticated) {
      console.log('Auth initialized but not authenticated, redirecting to login');
      router.push('/login');
      return;
    }

    // Auth is initialized and user is authenticated
    console.log('Auth ready - user is authenticated');
    setIsReady(true);
  }, [isInitialized, isAuthenticated, router]);

  return { isReady, isAuthenticated, isInitialized };
}
