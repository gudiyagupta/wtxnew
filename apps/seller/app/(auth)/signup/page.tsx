import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import SignUpControl from './signup-control';

export const metadata: Metadata = {
    title: `Create Account - ${PAGE_TITLE}`,
    description: '',
};

const SignUp = () => {
    return (
        <SignUpControl />
    )
}

export default SignUp;