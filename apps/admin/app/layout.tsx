import './global.css';

export const metadata = {
  title: 'Admin | WorldTradeX',
  description: 'WorldTradeX Admin Portal',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
