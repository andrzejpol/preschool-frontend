import {Avatar} from "@preschool/ui";
import {faMagnifyingGlass, faMessage} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {useAppSelector} from "../../store/hooks.ts";

const Navbar = () => {

  const {userFirstName, userRole} = useAppSelector(state => state.userData);


  return (
    <header className="flex items-center justify-between gap-6 px-4 py-4 lg:px-8">
      <div
        className="hidden w-80 items-center gap-2.5 rounded-xl bg-white px-3.5 text-sm text-preschoolMuted ring-1 ring-inset ring-preschoolLine focus-within:ring-2 focus-within:ring-preschoolDeep md:flex">
        <FontAwesomeIcon icon={faMagnifyingGlass}/>
        <input type="text" placeholder="Search..." aria-label="Search"
               className="w-full bg-transparent py-2.5 text-preschoolInk outline-none placeholder:text-preschoolMuted"/>
      </div>
      <div className="ml-auto flex items-center gap-5">
        <div className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-preschoolMuted ring-1 ring-inset ring-preschoolLine">
          <FontAwesomeIcon icon={faMessage}/>
          <span
            className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-preschoolSecondaryLight px-1 text-xs font-extrabold text-preschoolInk">1</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right leading-tight">
            <p className="text-sm font-bold">{userFirstName ? `Witaj, ${userFirstName}` : "Witaj"}</p>
            <p className="text-xs text-preschoolMuted">{userRole}</p>
          </div>
          <Avatar name={userFirstName || "?"}/>
        </div>
      </div>
    </header>
  )
};

export default Navbar;
