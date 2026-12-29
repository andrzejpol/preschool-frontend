import {Outlet} from "react-router-dom";
import GuestPage from "../GuestPage";
import Menu from "../Menu";
import Navbar from "../Navbar";
import {useUserRole} from "../../store/hooks.ts";

const DashboardLayout = () => {
  const role = useUserRole();

  return (
    <div className="flex h-screen bg-preschoolMist text-preschoolInk">
      <aside className="w-16 shrink-0 overflow-y-auto border-r border-preschoolLine bg-white px-2 py-4 lg:w-60 lg:px-4">
        <Menu/>
      </aside>
      {/* relative: inaczej ukryte napisy (sr-only) z dołu strony wydłużają cały dokument. */}
      <main className="relative min-w-0 flex-1 overflow-y-auto">
        <Navbar/>
        {role === "Guest" ? <GuestPage/> : <Outlet/>}
      </main>
    </div>
  )
}

export default DashboardLayout;
