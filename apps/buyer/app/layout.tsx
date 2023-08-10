import './global.css';
import logo from '../public/wtx-logo-2.png'

export const metadata = {
  title: 'Welcome to buyer',
  description: 'The Future of Food',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div id={'globalLoader'}>
          <div className="loader">
            <img src={logo.src} alt="WTX Logo 2" />
            <p>The Future of Food</p>
          </div>
        </div>
        {children}
      </body>
    </html>
  );
}
