import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import RegisterControl from './update-password-variant';

export const metadata: Metadata = {
    title: `Update Password - ${PAGE_TITLE}`,
    description: '',
};

const RegisterPage = () => {
    return (
        <RegisterControl />
    )
}

export default RegisterPage;