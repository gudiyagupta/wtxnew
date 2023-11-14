import { PAGE_TITLE } from "@wtx/helper";
import { AdminPageHeader } from "@wtx/shared/ui";
import { Metadata } from "next";
import UserList from "./user-list";

export const metadata: Metadata = {
  title: `Users - ${PAGE_TITLE}`,
  description: '',
};

function Users() {
  return (
    <>
      <AdminPageHeader name='Users' />
      <UserList />
    </>
  );
}

export default Users;