'use client';
import { useMutation } from '@apollo/client';
import { LOGOUTFCMTOEKN } from 'apps/ppd/graphql/mutation/auth';
import { clearUserData } from 'apps/ppd/utils';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

export default function LogoutBtn() {
  const [deleteFCMToken] = useMutation(LOGOUTFCMTOEKN);
  const router = useRouter();

  const handleLogout = async () =>{
  // FcmTokenId only exists once CreateUserDevice actually created a record, so
  // guard it: deleteUserDeviceId is a required String! and an undefined id would
  // reject before the request is sent, leaving the user stuck signed in.
  const id = Cookies.get("FcmTokenId")

    if (id) {
      try {
        await deleteFCMToken({
          variables: {
            deleteUserDeviceId: id,
          },
        });
      } catch (err) {
        // never block logout if the device cleanup fails
        console.log('[CHECK] [PPD-LOGOUT] DeleteUserDevice failed', err);
      }
    } else {
      console.warn(
        '[CHECK] [PPD-LOGOUT] FcmTokenId cookie missing, skipping DeleteUserDevice'
      );
    }

    const keysToKeep = ["ppdKycCompleteSeen"];

    Object.keys(localStorage).forEach((key) => {
      if (!keysToKeep.includes(key)) {
        localStorage.removeItem(key);
      }
    });

    clearUserData();
    Cookies.remove('accessToken');
    router.push('/');
  };
  return (
    <li
      className="nav-item cursor-pointer"
      onClick={() => {
        handleLogout();
      }}
    >
      <a className="nav-link">
        <div className="d-flex align-items-center">
          <span className="nav-link-icon">
            <i className="bi bi-box-arrow-left" />
          </span>
          <span className="nav-link-text">Logout</span>
        </div>
      </a>
    </li>
  );
}
