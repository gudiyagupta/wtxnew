"use client"
/* eslint-disable */
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { useRouter } from 'next/navigation';
import { API, Amplify, Auth } from 'aws-amplify';
import awsExports from 'src/aws-exports';
import { GraphQLQuery } from '@aws-amplify/api';
import { ToastContainer, toast } from 'react-toastify';

const getUser = /* GraphQL */ `
  query GetUser($id: ID!) {
    getUser(id: $id) {
      id
      name
      photo
      phone
      email
      role
      deleted
      buyers {
        nextToken
        __typename
      }
      sellers {
        nextToken
        __typename
      }
      devices {
        nextToken
        __typename
      }
      notifications {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;

const components = {
    Header() {
        return (
            <>
                <img src='https://cdn.worldtradex.com/img/favicon.png' width={100} alt='logo' className='logo' />
                <h4 className='text-muted text-center mt-4'>
                    World Trade X
                </h4>
            </>
        );
    }
}

const Login = () => {
    Amplify.configure(awsExports);
    const router = useRouter();

    const handelLogin = async (user: any) => {
        try {
            let adminUser = await API.graphql<GraphQLQuery<any>>({
                query: getUser,
                variables: {
                    id: user?.attributes?.sub
                }
            })
            if (adminUser?.data?.getUser?.role) {
                router.push("/dashboard");
            }
            else {
                toast.error("Incorrect Password Or Email")
                Auth.signOut();
            }
        } catch (err) {
            console.log(err)
        }

    }

    return (
        <div>
            <div className="wrapper">
                <div className="container">
                    <div className='authContainer'>
                        <ToastContainer/>
                        <Authenticator components={components}>
                            {({ user }) => { handelLogin(user);; return <></> }}
                        </Authenticator>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login