import type {ReactNode} from "react";
import {Navigate, Outlet} from "react-router-dom";
import type {UserRole} from "@preschool/auth";
import {useUserRole} from "../../store/hooks.ts";

type RoleBasedRouteProps = {
  // Bez children chroni wszystkie trasy zagnieżdżone, np. listę i szczegóły.
  children?: ReactNode;
  allowedRoles: UserRole[];
};

const RoleBasedRoute = ({children, allowedRoles}: RoleBasedRouteProps) => {
  const userRole = useUserRole();

  if (!userRole || !allowedRoles.includes(userRole)) {
    return <Navigate to="/dashboard/not-authorized" replace/>;
  }

  return children ?? <Outlet/>;
};

export default RoleBasedRoute;
