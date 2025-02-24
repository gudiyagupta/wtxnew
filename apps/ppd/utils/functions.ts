import { ApolloClient } from "@apollo/client";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
// custom
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { LOGOUTFCMTOEKN } from "../graphql/mutation/auth";

export const clearUserData = async () =>{
    try {
      // Clear Realtime Database data
     await signOut(auth)
  
      console.log("User logout from social firebase");
    } catch (error) {
      console.error("Error clearing user data or storage:", error);
    }
  }

export const handleDeleteFCM = async (client: ApolloClient<any>) => {
    const id = localStorage.getItem('FcmTokenId');
  
    if (!id) {
      return;
    }
    // api call - delete fcm token
    const  data  = await client.mutate({
      mutation: LOGOUTFCMTOEKN,
      variables: { deleteUserDeviceId: id },
    });
  };
  
  // fucntion to handle logout 
  export const handleGlobalLogout = () => {
    try {
      toast.success('Logout Success!');
      localStorage.clear();
      clearUserData();
      Cookies.remove('accessToken');
      Cookies.remove('googtrans');
      
      window.location.href = '/login';
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
  };
  
  