"use client"
import { GraphQLQuery } from '@aws-amplify/api';
import { Spinner } from "@wtx/shared/ui";
import { API, Amplify, Auth } from "aws-amplify";
import { useEffect, useState } from "react";
import awsmobile from 'src/aws-exports';
// import profiles from '../../public/Images/profile.svg'

const customGetUser = /* GraphQL */ `
  query GetUser($id: ID!) {
    getUser(id: $id) {
      id
      name
      photo
      phone
      email
      role
      deleted
      createdAt
      updatedAt
      __typename
    }
  }
`;

interface UserDataProps {
    id?: string
    name?: string
    photo?: string | null
    phone?: string | null
    email: string
    role: string | null
    deleted?: boolean | null
}
interface UserProps {
    getUser: UserDataProps
}

const UserProfile = () => {
    const [spinner, showSpinner] = useState<boolean>(true)
    const [profile, setProfile] = useState<UserDataProps>()

    // useEffect(() => {
    //     Amplify.configure(awsmobile)
    //     handleGetUser()
    // }, [])

    // const handleGetUser = async () => {
    //     try {
    //         showSpinner(true)
    //     let user: any = await Auth.currentAuthenticatedUser()
    //     const currentUser = await API.graphql<GraphQLQuery<UserProps>>({
    //         query: customGetUser,
    //         variables: {
    //             id: user?.username
    //         }
    //     })
    //     if(currentUser?.data?.getUser === null){
    //         window.location.href = "/"
    //     }
    //     setProfile({
    //         name: currentUser.data?.getUser?.name ? currentUser.data?.getUser?.name : '',
    //         photo: currentUser?.data?.getUser?.photo ? currentUser?.data?.getUser?.photo : '',
    //         email: currentUser?.data?.getUser?.email ? currentUser?.data?.getUser?.email :'',
    //         role: currentUser?.data?.getUser?.role ? currentUser?.data?.getUser?.role : null,
    //     })
    //     } catch (error) {
    //         console.log(error)
    //         window.location.href = "/"
    //     }finally{showSpinner(false)}
        
    // }

    // async function handleLogout() {
    //     try {
    //         await Auth.signOut()
    //         window.localStorage.clear()
    //         window.location.href = "/"
    //     } catch (error) {
    //         console.log(error)
    //     }
    // }

    const handleGoBack = () => {
        history.go(-1)
    }

    return (
            <section className="pt-5">
                <nav className="header">
                    <div className="container">
                        <div className="header-body">
                            <div className="d-flex align-items-center justify-content-between">
                                <div className="col">
                                    <h6 className="header-title">Seller Details</h6>
                                </div>
                                <div >
                                    <button className='btn btn-primary' onClick={() => handleGoBack()}>Back</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </nav>
                <div className='container'>
                    <div className='row'>
                        <div className='col-12 col-md-7 col-lg-6'>
                           
                        </div>
                        
                    </div>
                </div>
            </section>
    )
}

export default UserProfile