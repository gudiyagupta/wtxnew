'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import { toast } from 'react-hot-toast';

export interface ModulePasswordProps {
  /** Cookie name to check/set for password verification (e.g., 'sellerPasswordVerified') */
  cookieName: string;
  /** Expected password to verify against (from environment variable) */
  expectedPassword: string;
  /** Cookie expiration days (default: 7) */
  cookieExpirationDays?: number;
  /** Default redirect path after successful verification (e.g., '/app/dashboard') */
  defaultRedirect?: string;
  /** Label for the password input field */
  passwordLabel?: string;
  /** Description text shown above the password input */
  description?: string;
  /** Title shown at the top */
  title?: string;
  /** Custom wrapper component (e.g., AuthLayout) */
  wrapperComponent?: React.ComponentType<{ children: React.ReactNode }>;
  /** Number of password digits (default: 6) */
  numDigits?: number;
  /** Custom success message */
  successMessage?: string;
  /** Custom error message */
  errorMessage?: string;
  /** Callback function called on successful verification (if provided, redirect is skipped) */
  onVerifySuccess?: () => void;
  /** If true, skip auto-redirect check on mount */
  skipAutoRedirect?: boolean;
}

export function ModulePassword({
  cookieName,
  expectedPassword,
  cookieExpirationDays = 7,
  defaultRedirect = '/app/dashboard',
  passwordLabel = 'Enter Password',
  description = 'Please enter the password to access this platform',
  title,
  wrapperComponent: WrapperComponent,
  numDigits = 6,
  successMessage = 'Password verified successfully!',
  errorMessage = 'Invalid password. Please try again.',
  onVerifySuccess,
  skipAutoRedirect = false,
}: ModulePasswordProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Skip auto-redirect if flag is set
    if (skipAutoRedirect) {
      return;
    }
    // Check if password is already verified
    const isVerified = Cookies.get(cookieName);
    if (isVerified === 'true') {
      const redirectPath = searchParams.get('redirect') || defaultRedirect;
      router.push(redirectPath);
    }
  }, [router, searchParams, cookieName, defaultRedirect, skipAutoRedirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    setLoading(true);

    try {
      // Verify password directly against expected password
      if (password === expectedPassword) {
        // Set cookie for specified number of days
        Cookies.set(cookieName, 'true', {
          expires: cookieExpirationDays,
          secure: true,
          sameSite: 'strict',
        });

        toast.success(successMessage);

        // If callback provided, use it instead of redirecting
        if (onVerifySuccess) {
          onVerifySuccess();
        } else {
          // Redirect to intended path or default
          const redirectPath = searchParams.get('redirect') || defaultRedirect;
          router.push(redirectPath);
        }
      } else {
        setError(errorMessage);
        setPassword('');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error('Password verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const content = (
    <div className="container">
      <div
        className="row justify-content-center align-items-center"
        style={{ minHeight: '100vh' }}
      >
        <div className="col-12 col-md-6 col-xl-3">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              {title && (
                <div className="text-center mb-4">
                  <h2 className="h4 mb-2">{title}</h2>
                </div>
              )}
              <div className="text-center mb-4">
                <p className="text-muted">{description}</p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="d-flex flex-column align-items-center"
              >
                <div className="mb-3 w-100">
                  <label htmlFor="password" className="form-label">
                    {passwordLabel}
                  </label>
                  <input
                    type="password"
                    id="password"
                    required
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={`Enter  password`}
                    autoFocus
                    disabled={loading}
                  />
                  {error && (
                    <div className="text-danger mt-2 small">{error}</div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary mx-auto mb-3 mt-2"
                  disabled={loading || !password.trim()}
                >
                  {loading ? 'Verifying...' : 'Verify Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (WrapperComponent) {
    return <WrapperComponent>{content}</WrapperComponent>;
  }

  return content;
}

export default ModulePassword;
