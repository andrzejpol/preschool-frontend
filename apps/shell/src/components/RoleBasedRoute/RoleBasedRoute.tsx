import type {ReactNode} from "react";
import {Navigate} from "react-router-dom";
import {useAppSelector} from "../../store/hooks.ts";

type RoleBasedRouteProps = {
  children: ReactNode;
  allowedRoles: string[];
};

const RoleBasedRoute = ({children, allowedRoles}: RoleBasedRouteProps) => {
  const {userRole} = useAppSelector(state => state.userData);

  if (!allowedRoles.includes(userRole)) {
    return <Navigate to="/dashboard/not-authorized" replace/>;
  }

  return children;
};

export default RoleBasedRoute;
