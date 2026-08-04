'use client';

import { useMutation } from '@apollo/client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
// custom
import { GENERATE_AUTHTOKEN_ACTION } from 'apps/ppd/graphql/mutation/auth';
import { CREATE_PUSH_NOTIFICATION } from 'apps/ppd/graphql/mutation/query';
import FcmTokenComp from 'apps/ppd/components/firebaseForeground/firebaseForeground';
import { registerUserDeviceOnAuth } from 'apps/ppd/utils/userDevice';

const SwitchToPPD = () => {
  const params = useParams();
  const token = params?.token as string | undefined;
  const [fcmCalled, setFCMCalled] = useState(false);
  const [generateAuthTokenAction] = useMutation(GENERATE_AUTHTOKEN_ACTION);
  // api - register this device for push notifications
  const [createPushNotification] = useMutation(CREATE_PUSH_NOTIFICATION);

  // handle switch seller to ppd
  useEffect(() => {
    const fetchAuthToken = async () => {
      if (token) {
        try {
          // call api - authenticate seller token for ppd
          const { data: response } = await generateAuthTokenAction({
            variables: {
              input: {
                code: token,
              },
            },
          });

          // handle response
          if (response?.generateAuthToken?.success) {
            toast.success(response?.generateAuthToken?.message);
            setFCMCalled(true);
            Cookies.set('onboardedStatus', response?.generateAuthToken?.onboardedStatus, {
              expires: 1,
              secure: true,
            });
            Cookies.set('accessToken',response?.generateAuthToken?.accessToken, {
                expires: 1,
                secure: true,
            });
            Cookies.set('idToken', response?.generateAuthToken?.idToken, {
              expires: 1,
              secure: true,
            });
            Cookies.set('refreshToken',response?.generateAuthToken?.refreshToken, {
              expires: 1,
              secure: true,
            });
            Cookies.set('userId', response?.generateAuthToken?.userId, {
              expires: 1,
              secure: true,
            });
            
            localStorage.setItem('userName', response?.generateAuthToken?.userName);
            localStorage.setItem('email', response?.generateAuthToken?.email);
            console.log(
              '[CHECK] [PPD-SWITCH] switch to PPD success - auth cookies stored, starting device registration'
            );
            // register device for push - runs after the tokens are stored and
            // never gates the redirect below
            await registerUserDeviceOnAuth(createPushNotification);
            console.log(
              '[CHECK] [PPD-SWITCH] device registration finished, redirecting now'
            );
            // redirect to dashboard
            window.location.href = '/app/dashboard';
          } else {
            // if api fails
            toast.error(response?.generateAuthToken?.message);
            setTimeout(() => {
              window.location.href = '/login';
            }, 2000);
          }
        } catch (error) {
          console.error('Error fetching auth token:', error);
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        }
      }
    };

    fetchAuthToken();
  }, [token]);

  return (
    <div className="col-12 col-md-12 col-xl-12 sign_up_container p-4">
      {fcmCalled && <FcmTokenComp />}

      <div
        className="row bg-white col-12 col-sm-12 col-md-6 col-lg-5 col-xl-5 z-index-100 d-flex align-items-center justify-content-center rounded"
        style={{ margin: '40px 20px' }}
      >
        <div className="text-center p-4">
          <h2>
            <span
              className="spinner-border loader-btn"
              role="status"
              aria-hidden="true"
            ></span>{' '}
            Switching to PPD, please wait...
          </h2>
        </div>
      </div>
    </div>
  );
};

export default SwitchToPPD;
