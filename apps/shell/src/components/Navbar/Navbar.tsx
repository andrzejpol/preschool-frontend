import {useEffect, useRef, useState} from "react";
import {Link} from "react-router-dom";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faChevronDown, faGear, faRightFromBracket} from "@fortawesome/free-solid-svg-icons";
import {Avatar} from "@preschool/ui";
import {pageRoles} from "../../pageRoles.ts";
import {useAppSelector, useUserRole} from "../../store/hooks.ts";
import {t} from "../../translations.ts";

const Navbar = () => {
  const userFirstName = useAppSelector((state) => state.userData.userFirstName);
  const role = useUserRole();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: Event) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    // focusin: Tab poza ostatni link też zamyka menu.
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const links = [
    {icon: faGear, label: t("Settings"), href: "/settings", isVisible: pageRoles.settings.some((allowed) => allowed === role)},
    {icon: faRightFromBracket, label: t("Log out"), href: "/logout", isVisible: true},
  ];

  return (
    <header className="flex justify-end px-4 py-3 lg:px-8">
      <div ref={menuRef} className="relative">
        <button ref={buttonRef} type="button" aria-expanded={isOpen} aria-controls="account-menu"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 rounded-2xl py-1.5 pl-3 pr-2 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep">
          <span className="text-right leading-tight">
            <span className="block text-sm font-bold">{userFirstName ? t("Hello, {userFirstName}", {userFirstName}) : t("Hello")}</span>
            <span className="block text-xs text-preschoolMuted">{role && t(role)}</span>
          </span>
          <Avatar name={userFirstName || "?"}/>
          <FontAwesomeIcon icon={faChevronDown} className={`text-xs text-preschoolMuted transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}/>
          <span className="sr-only">{t("Account menu")}</span>
        </button>
        <ul id="account-menu" hidden={!isOpen}
            className="absolute right-0 top-full z-10 mt-2 w-48 rounded-2xl bg-white p-2 text-sm shadow-lg ring-1 ring-preschoolLine">
          {links.filter(({isVisible}) => isVisible).map(({icon, label, href}) => (
            <li key={href}>
              <Link to={href} onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold hover:bg-preschoolMist focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep">
                <FontAwesomeIcon icon={icon} fixedWidth className="text-preschoolMuted"/>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
};

export default Navbar;
