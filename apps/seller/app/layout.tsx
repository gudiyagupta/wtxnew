'use client'

import { Amplify } from 'aws-amplify';
import awsExports from 'src/aws-exports';

import '@aws-amplify/ui-react/styles.css';

Amplify.configure(awsExports);

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en'>
      <head>
        <link href='/css/theme.min.css' rel='stylesheet' />
        {/* <link href='/css/custom.css' rel='stylesheet' /> */}
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}