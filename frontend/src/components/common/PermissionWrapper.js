import React, { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const PermissionWrapper = ({ requiredPermission, children }) => {
  const { user } = useContext(AuthContext);

  if (!user || !user.permissions) {
    return null; // No user or permissions available
  }

  const hasPermission = () => {
    if (Array.isArray(requiredPermission)) {
      // Check if user has at least one required permission
      return requiredPermission.some((permission) => user.permissions.includes(permission));
    }
    // Single permission check
    return user.permissions.includes(requiredPermission);
  };

  return hasPermission() ? <>{children}</> : null;
};

export default PermissionWrapper;
