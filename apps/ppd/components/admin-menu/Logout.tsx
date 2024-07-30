"use client"
import { useMutation } from "@apollo/client"
import { LOGOUTFCMTOEKN } from "apps/ppd/graphql/mutation/auth"
import { Auth } from "aws-amplify"

export default function LogoutBtn() {
  const [deleteFCMToken] = useMutation(LOGOUTFCMTOEKN)
  const handleLogout = async () =>{
  const id = localStorage.getItem("FcmTokenId")

    const data = await deleteFCMToken({
      variables:{
          deleteUserDeviceId:id
      }
    })

    if(data){
      Auth.signOut()
      window.localStorage.clear()
      window.location.href = "/"
    }
  }
  return (
    <li className='nav-item cursor-pointer' onClick={()=>{
       handleLogout()
    }}>
    <a className='nav-link' >
      <div className='d-flex align-items-center'>
        <span className='nav-link-icon'>
          {/* <i className="bi bi-box-arrow-left" /> */}
        </span>
        <span className='nav-link-text'>Logout</span>
      </div>
    </a>
  </li>
  )
}
