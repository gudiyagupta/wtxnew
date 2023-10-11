'use client'

import { Amplify } from 'aws-amplify';
import store from 'libs/helper/src/lib/store';
import { Provider } from 'react-redux';
import awsExports from 'src/aws-exports';

import '@aws-amplify/ui-react/styles.css';
import { storeUser } from '@wtx/helper';

Amplify.configure(awsExports);

if (typeof window !== "undefined") {
  const data: string | null = window.localStorage.getItem('wtx')
  if (data) {
    const json = JSON.parse(data);
    console.log('json', json)
    store.dispatch(storeUser(json.user));
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en'>
      <head>
        <link href='/css/theme.min.css' rel='stylesheet' />
        <link href='/css/custom.css' rel='stylesheet' />
        <link href='/font/bootstrap-icons.min.css' rel='stylesheet' />
        <link href='/font/feather-icons.css' rel='stylesheet' />

      </head>
      <body>
        <Provider store={store}>
          {children}
        </Provider>
      </body>
      <script async src='https://cdn.jsdelivr.net/npm/bootstrap@5.3.1/dist/js/bootstrap.bundle.min.js' integrity='sha384-HwwvtgBNo3bZJJLYd8oVXjrBZt8cqVSpeBNS5n7C8IVInixGAoxmnlMuBnhbgrkm' />
      <script async src='https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/js/bootstrap.bundle.min.js' integrity='sha384-ENjdO4Dr2bkBIFxQpeoTz1HIcje39Wm4jDKdf19U8gI4ddQ3GYNS7NTKfAdVQSZe' crossOrigin='anonymous' />
      <script async src='https://code.jquery.com/jquery-3.2.1.slim.min.js' integrity='sha384-KJ3o2DKtIkvYIK3UENzmM7KCkRr/rE9/Qpg6aAZGJwFDMVNA/GpGFF93hXpG5KkN' crossOrigin='anonymous' />
      <script async src='https://cdnjs.cloudflare.com/ajax/libs/popper.js/1.12.3/umd/popper.min.js' integrity='sha384-vFJXuSJphROIrBnz7yo7oB41mKfc8JzQZiCq4NCceLEaO4IHwicKwpJf9c9IpFgh' crossOrigin='anonymous' />
      <script async src='https://maxcdn.bootstrapcdn.com/bootstrap/4.0.0-beta.2/js/bootstrap.min.js' integrity='sha384-alpBpkh1PFOepccYVYDB4do5UnbKysX5WZXm3XxPqe5iKTfUKjNkCk9SaVuEZflJ' crossOrigin='anonymous' />
    </html>
  );
}