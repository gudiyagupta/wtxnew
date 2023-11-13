import UserController from './user-controller';
import { Metadata } from "next";

/* eslint-disable-next-line */



export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `WorldTradeX - Users`,
  }
}

function Users() {

  return (
    <UserController />
  );
}

export default Users;
