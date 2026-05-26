'use client';

import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();
  const pathname = usePathname();
  const isAppPath = pathname.startsWith('/app');

  return (
    <div className="d-flex flex-column align-items-center justify-content-center min-vh-50 text-center px-3 relative">
      <div
        className={`${!isAppPath ? 'mb-4' : ''}`}
        style={{
          maxWidth: isAppPath ? '650px' : '700px',
          width: '100%',
        }}
      >
        <Image
          src="/data/404 error.svg"
          alt="404 - Page not found"
          width={isAppPath ? 650 : 700}
          height={500}
          priority
          style={{ width: '100%', height: 'auto' }}
        />
      </div>
      <button
        className="btn btn-primary px-4 py-2"
        style={{
          position: 'absolute',
          marginTop: '21rem',
        }}
        onClick={() =>
          isAppPath ? router.push('/app/dashboard') : router.push('/')
        }
      >
        Go to {isAppPath ? 'Dashboard' : 'Home'}
      </button>
    </div>
  );
}
