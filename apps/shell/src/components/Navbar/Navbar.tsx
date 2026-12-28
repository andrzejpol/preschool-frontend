import {Avatar} from "@preschool/ui";
import {useAppSelector} from "../../store/hooks.ts";

const Navbar = () => {

  const {userFirstName, userRole} = useAppSelector(state => state.userData);


  return (
    <header className="flex items-center justify-end gap-3 px-4 py-4 lg:px-8">
      <div className="text-right leading-tight">
        <p className="text-sm font-bold">{userFirstName ? `Witaj, ${userFirstName}` : "Witaj"}</p>
        <p className="text-xs text-preschoolMuted">{userRole}</p>
      </div>
      <Avatar name={userFirstName || "?"}/>
    </header>
  )
};

export default Navbar;
