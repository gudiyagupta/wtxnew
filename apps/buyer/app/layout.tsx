import { Amplify } from 'aws-amplify';
import awsExports from 'src/aws-exports';
import Footer from '../components/footer/footer';
import Header from '../components/header/header';
import Menu from '../components/menu/menu';
import { GlobalContextProvider } from './Context/store';

import '@aws-amplify/ui-react/styles.css';
import 'react-phone-number-input/style.css';
import 'react-toastify/dist/ReactToastify.css';

awsExports.oauth.domain = 'auth.worldtradex.com';
awsExports.oauth.redirectSignIn = process.env.NX_AUTH_SIGN_IN_REDIRECT || 'http://localhost:4200';
awsExports.oauth.redirectSignOut = process.env.NX_AUTH_SIGN_OUT_REDIRECT || 'http://localhost:4200/';
Amplify.configure(awsExports);

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en'>
      <head>
        <link rel='stylesheet' href='https://cdn.worldtradex.com/css/theme.min.css' />
        <link rel='stylesheet' href='https://cdn.worldtradex.com/css/custom.css' />
        <link rel='stylesheet' href='https://cdn.worldtradex.com/css/feather-icons.css' />
        <link rel='stylesheet' href='https://wtx-cdn.s3.amazonaws.com/css/feather-icons.css' />
        <link rel='stylesheet' href='https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css' />
      </head>
      <body>
        <GlobalContextProvider>
          <Header />
          <Menu />
          <main>
            {children}
          </main>
          <Footer />
        </GlobalContextProvider>
      </body>
      <script async src='https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/js/bootstrap.bundle.min.js' integrity='sha384-ENjdO4Dr2bkBIFxQpeoTz1HIcje39Wm4jDKdf19U8gI4ddQ3GYNS7NTKfAdVQSZe' crossOrigin='anonymous' />
      <script async src='https://code.jquery.com/jquery-3.2.1.slim.min.js' integrity='sha384-KJ3o2DKtIkvYIK3UENzmM7KCkRr/rE9/Qpg6aAZGJwFDMVNA/GpGFF93hXpG5KkN' crossOrigin='anonymous' />
      <script async src='https://cdnjs.cloudflare.com/ajax/libs/popper.js/1.12.3/umd/popper.min.js' integrity='sha384-vFJXuSJphROIrBnz7yo7oB41mKfc8JzQZiCq4NCceLEaO4IHwicKwpJf9c9IpFgh' crossOrigin='anonymous' />
      <script async src="https://www.googletagmanager.com/gtag/js?id=G-WQMVJEYTNG"></script>
      <script src="https://maps.googleapis.com/maps/api/js?key=AIzaSyD6ejCRm3Z3wcbKPt4qZrNTEMc0E-S_8hc&libraries=places&callback=Function.prototype"></script>

      <script id="google-analytics">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
 
          gtag('config', 'G-WQMVJEYTNG');
        `}
      </script>
    </html>
  );
}