import {useEffect} from "react";
import {Link, NavLink, useLocation} from "react-router-dom";
import Wordmark from "../Wordmark";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faChalkboardUser, faClipboardUser,
  faGear, faGraduationCap,
  faHouse, faMessage, faPeopleGroup,
  faPersonBreastfeeding,
  faRightFromBracket,
  faUserGear,
  type IconDefinition
} from "@fortawesome/free-solid-svg-icons";
import type {UserRole} from "@preschool/auth";
import {connectToConversations, subscribeToConversations} from "../../liveConversations.ts";
import {pageRoles} from "../../pageRoles.ts";
import {useAppSelector, useRefreshUnreadMessages, useUserRole} from "../../store/hooks.ts";

type MenuItem = {
  icon: IconDefinition;
  label: string;
  href: string;
  visible: UserRole[];
};

const menuItems: { title: string; items: MenuItem[] }[] = [
  {
    title: "Menu",
    items: [
      {
        icon: faHouse,
        label: "Home",
        href: "/dashboard",
        visible: ["Admin", "Teacher", "Parent", "Guest"],
      },
      {
        icon: faChalkboardUser,
        label: "Teachers",
        href: "/dashboard/teachers",
        visible: pageRoles.teachers,
      },
      {
        icon: faGraduationCap,
        label: "Students",
        href: "/dashboard/students",
        visible: pageRoles.students,
      },
      {
        icon: faPersonBreastfeeding,
        label: "Parents",
        href: "/dashboard/parents",
        visible: pageRoles.parents,
      },
      {
        icon: faPeopleGroup,
        label: "Groups",
        href: "/dashboard/groups",
        visible: pageRoles.groups,
      },
      {
        icon: faClipboardUser,
        label: "Attendance",
        href: "/dashboard/attendance",
        visible: pageRoles.attendance,
      },
      {
        icon: faCalendarDays,
        label: "Events",
        href: "/dashboard/events",
        visible: pageRoles.events,
      },
      {
        icon: faUserGear,
        label: "Users",
        href: "/dashboard/users",
        visible: pageRoles.users,
      },
      {
        icon: faMessage,
        label: "Messages",
        href: "/dashboard/messages",
        visible: pageRoles.messages,
      }
    ]
  },
  {
    title: "Other",
    items: [
      {
        icon: faGear,
        label: "Settings",
        href: "/settings",
        visible: pageRoles.settings,
      },
      {
        icon: faRightFromBracket,
        label: "Logout",
        href: "/logout",
        visible: ["Admin", "Teacher", "Parent", "Guest"],
      }
    ]
  }
]
const Menu = () => {
  const role = useUserRole();
  const {pathname} = useLocation();
  const unreadMessages = useAppSelector((state) => state.unreadMessages.conversations + state.unreadMessages.announcements);
  const refreshUnreadMessages = useRefreshUnreadMessages();
  const hasMessages = pageRoles.messages.some((allowed) => allowed === role);

  // Odświeżamy licznik przy każdej zmianie strony.
  useEffect(() => {
    if (hasMessages) refreshUnreadMessages();
  }, [hasMessages, pathname, refreshUnreadMessages]);

  // Menu jest na każdej stronie po zalogowaniu i znika przy wylogowaniu, tak samo jak połączenie.
  useEffect(() => {
    if (!hasMessages) return;
    const unsubscribe = subscribeToConversations(refreshUnreadMessages);
    const disconnect = connectToConversations();
    return () => {
      unsubscribe();
      disconnect();
    };
  }, [hasMessages, refreshUnreadMessages]);

  return (
    <>
      <Link to={"/dashboard"} className="mb-4 mt-2 hidden px-3 lg:block">
        <Wordmark className="text-[1.7rem]"/>
      </Link>
      <nav className="text-sm">
        {menuItems.map((menuItem) => (
          <div className="mb-4 flex flex-col gap-1" key={menuItem.title}>
            <span className="hidden px-3 pb-1 pt-3 text-xs font-bold text-preschoolMuted lg:block">
              {menuItem.title}
            </span>
            {menuItem.items.filter((item) => role && item.visible.includes(role)).map((item) => (
              <NavLink to={item.href} end={item.href === "/dashboard"} key={item.label} title={item.label}
                       className={({isActive}) =>
                         `relative flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition-colors lg:justify-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep ${
                           isActive
                             ? "bg-preschoolTint text-preschoolDeep"
                             : "text-preschoolMuted hover:bg-preschoolMist hover:text-preschoolInk"
                         }`}
              >
                <FontAwesomeIcon icon={item.icon} fixedWidth className="text-base"/>
                <span className="sr-only lg:not-sr-only">{item.label}</span>
                {item.href === "/dashboard/messages" && unreadMessages > 0 && (
                  <span className="absolute right-0.5 top-0.5 rounded-full bg-preschoolDeep px-1.5 py-0.5 text-[11px] font-bold leading-none text-white lg:static lg:ml-auto lg:px-2 lg:py-1">
                    {unreadMessages > 99 ? "99+" : unreadMessages}<span className="sr-only"> unread</span>
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </>
  );
};

export default Menu;
