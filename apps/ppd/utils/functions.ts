import { ApolloClient } from "@apollo/client";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
// custom
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { LOGOUTFCMTOEKN } from "../graphql/mutation/auth";
import moment from "moment";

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
  
   export  const formatChatDate = (date: any) => {
    const today = moment().format('YYYY-MM-DD');
    const yesterday = moment().subtract(1, 'day').format('YYYY-MM-DD');
    if (date === today) {
      return 'Today';
    } else if (date === yesterday) {
      return 'Yesterday';
    } else {
      return moment(date).format('YYYY-MM-DD');
    }
  };
   // Function to find common dates
  export const findCommonDates = (messagesByDate: any) => {
    const commonDates = [];
    for (const date in messagesByDate) {
      if (messagesByDate[date].length >= 1) {
        commonDates.push(date);
      }
    }
    return commonDates;
  };
