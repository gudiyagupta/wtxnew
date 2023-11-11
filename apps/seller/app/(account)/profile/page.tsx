import AdminLayout from "apps/seller/components/admin-layout/admin-layout";
import ProfileLayout from "./profileLayout";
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

const Profile = () => {
    

    return (
        <AdminLayout>
            <ProfileLayout />
        </AdminLayout>
    )
}

export default Profile