import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const PrivateRoute = ({ children, requiredRole }) => {
  const { user } = useContext(AuthContext);

  // If no user, redirect to login
  if (!user) {
    return <Navigate to="/" />;
  }

  // If no role and a role is required, redirect to 404 or unauthorized page
  if (requiredRole && !user.role) {
    return <Navigate to="/404" replace />;
  }

  // Check if user has the required role
  const hasRole = Array.isArray(requiredRole)
    ? requiredRole.includes(user.role)  // Array check
    : user.role === requiredRole;       // Single role check

  // If no matching role, redirect to 404 or unauthorized page
  if (requiredRole && !hasRole) {
    return <Navigate to="/404" replace />;
  }
  // If user and role are valid, render children
  return children;
};

export default PrivateRoute;