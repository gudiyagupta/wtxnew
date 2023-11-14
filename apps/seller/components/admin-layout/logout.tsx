'use client';
import { Auth } from 'aws-amplify';

const Logout = () => {
    const handleSignOut = () => {
        Auth.signOut();
        localStorage.clear()
        window.location.href = "/"
      }
    

    return (
        <li>
        <div className='dropdown-item' style={{cursor:"pointer"}}  onClick={() => handleSignOut()}>
          Log Out
        </div>
      </li>
    )
}

export default Logout