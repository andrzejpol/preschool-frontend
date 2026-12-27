import {Navigate} from "react-router-dom";
import {getCurrentUser} from "@preschool/auth";
import React from "react";

const ProtectedRoute = ({children}: { children: React.ReactNode }) => {
  return getCurrentUser() ? children : <Navigate to="/login"/>;
};

export default ProtectedRoute;
