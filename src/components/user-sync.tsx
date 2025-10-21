// src/components/auth/user-sync.tsx
'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

export default function UserSync() {
  const { isLoaded, isSignedIn, user } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      // Sync user with our database
      fetch('/api/user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      .then(response => response.json())
      .then(data => {
        console.log('User sync response:', data);
        // Refresh the page to ensure all user data is loaded
        router.refresh();
      })
      .catch(error => {
        console.error('Error syncing user:', error);
      });
    }
  }, [isLoaded, isSignedIn, user, router]);

  return null;
}