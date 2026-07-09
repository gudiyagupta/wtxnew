'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  function handleReset() {
    router.refresh();
    reset();
  }

  return (
    <div className="d-flex flex-column align-items-center justify-content-center min-vh-100 text-center px-3">
      <div style={{ maxWidth: '700px', width: '100%' }}>
        <Image
          src="/data/Connection Error.svg"
          alt="Connection Error"
          width={700}
          height={500}
          priority
          style={{ width: '100%', height: 'auto' }}
        />
      </div>
      <h2 className="mb-3 fw-bold text-dark">Oops! Something went wrong</h2>
      <p className="text-muted mb-4">
        We couldn&apos;t complete your request. Please try again.
      </p>
      <div className="d-flex gap-3">
        <button
          className="btn btn-outline-secondary px-4 py-2"
          onClick={() => reset()}
        >
          Try Again
        </button>
        <Link
          href="/"
          className="btn btn-primary px-4 py-2 text-white text-decoration-none"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
}