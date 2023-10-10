export interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout(props: AdminLayoutProps) {
  return (
    <div>
      <h1>Welcome to AdminLayout!</h1>
      {props.children}
    </div>
  );
}

export default AdminLayout;