import AdminLayout from "apps/seller/components/admin-layout/admin-layout"
import DashboardPage from "./dashboardPage"
import { AdminPageHeader } from "@wtx/shared/ui"

const Dashboard = () => {
    return (
        <AdminLayout>
            <AdminPageHeader name='Dashboard' />
            <DashboardPage />
        </AdminLayout>
    )
}

export default Dashboard