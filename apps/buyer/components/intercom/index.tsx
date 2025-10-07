import { useEffect } from 'react';
import Intercom from '@intercom/messenger-js-sdk';
import Cookies from 'js-cookie';

export default function IntercomDemo() {
    useEffect(() => {
        const userId = Cookies.get('userId');
        const email = Cookies.get('email');
        const name = Cookies.get('userName');
        Intercom({
            app_id: "ivpnr4nv",
            //   intercom_user_jwt: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiYWJoaTEyMyIsImVtYWlsIjoiYWJoaTEyM0BnbWFpbC5jb20iLCJzZW5zaXRpdmVfYXR0cmlidXRlMSI6InNlbnNpdGl2ZS1kYXRhMSIsInNlbnNpdGl2ZV9hdHRyaWJ1dGUyIjoic2Vuc2l0aXZlLWRhdGEyIiwic2Vuc2l0aXZlX2F0dHJpYnV0ZTMiOiJzZW5zaXRpdmUtZGF0YTMiLCJpYXQiOjE3NTg4MDE0MzgsImV4cCI6MTc1ODg4NzgzOH0.YZ1ZvtuCIW1ku_yzo3uBE25GCogwmhHbx465_UGhRYM",
            user_id: userId,
            email: email,
            name: name,
            // created_at: createdAt,
            // non_sensitive_attribute1: "non-sensitive",
            //   non_sensitive_attribute2: "non-sensitive",
            //   non_sensitive_attribute3: "non-sensitive",
            //   session_duration: 86400000
        });

        return () => {
            // Cleanup if needed
            if (window?.Intercom) {
                window?.Intercom('shutdown');
            }
        };
    }, []);

    return null; // This component just initializes Intercom
}