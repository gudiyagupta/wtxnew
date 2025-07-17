import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import UserList from './user-list';

export const metadata: Metadata = {
  title: `Users - ${PAGE_TITLE}`,
  description: '',
};

function Users() {
  return (
    <>
      <UserList />
    </>
  );
}

export default Users;
