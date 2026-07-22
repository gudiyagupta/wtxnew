import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import SsoControl from './sso-control';

// This route performs Firebase-backed SSO on the client; it is not meaningful
// to statically prerender it (and doing so evaluates Firebase at build time).
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: `Single Sign On - ${PAGE_TITLE}`,
    description: '',
};

const SsoPage = () => {
    return (
        <SsoControl />
    )
}

export default SsoPage;