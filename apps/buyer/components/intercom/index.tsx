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