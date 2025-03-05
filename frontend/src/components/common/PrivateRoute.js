import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from "../context/AuthContext";

const PrivateRoute = ({ children, requiredPermission }) => {
  const { user } = useContext(AuthContext);

  // If no user, redirect to login
  if (!user) {
    return <Navigate to="/" />;
  }

  // If requiredPermission is an array, check if the user has any of the permissions
  const hasPermission = Array.isArray(requiredPermission)
    ? requiredPermission.some(permission => user.permissions.includes(permission))
    : user.permissions.includes(requiredPermission);

  // If no permission found, redirect to 404 or Unauthorized page
  if (requiredPermission && !hasPermission) {
    return <Navigate to="/404" replace />;
  }

  // If user and permissions are valid, render children
  return children;
};

export default PrivateRoute;
