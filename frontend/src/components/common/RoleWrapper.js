import React, { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const RoleWrapper = ({ requiredRole, children }) => {
  const { user } = useContext(AuthContext);

  // If no user or no role, deny access
  if (!user || !user.role) {
    return null; // No user or role available (e.g., STUDENT or GENERIC)
  }

  const hasRole = () => {
    if (Array.isArray(requiredRole)) {
      // Check if user's role is in the array of required roles
      return requiredRole.includes(user.role);
    }
    // Single role check
    return user.role === requiredRole;
  };

  return hasRole() ? <>{children}</> : null;
};

export default RoleWrapper;