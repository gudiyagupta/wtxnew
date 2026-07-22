import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import LogoutControl from './logout-control';

// Logout runs Firebase sign-out on the client; it is not meaningful to
// statically prerender it (and doing so evaluates Firebase at build time).
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Logout - ${PAGE_TITLE}`,
  description: '',
};

const LogoutPage = () => {
  return (
    <LogoutControl />
  );
}

export default LogoutPage;