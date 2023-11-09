'use client';
import { Auth } from 'aws-amplify';

const Logout = () => {
    const handleSignOut = () => {
        Auth.signOut()
      }
    

    return (
        <li>
        <div className='dropdown-item' onClick={() => handleSignOut()}>
          Log Out
        </div>
      </li>
    )
}

export default Logout