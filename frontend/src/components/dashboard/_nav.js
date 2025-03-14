import React from 'react';
import CIcon from '@coreui/icons-react';
import { 
  cilSpeedometer, 
  cilBuilding, 
  cilSchool, 
  cilEducation, 
  cilIndustry, 
  cilUser,
  cilUserFollow, 
} from '@coreui/icons';
import { CNavItem } from '@coreui/react';
import Roles from '../common/Roles';

// Define a mapping for dashboard names based on roles
const dashboardNames = {
  [Roles.SUPER_ADMIN]: 'Admin Dashboard',
  [Roles.PLACEMENT_OFFICER]: 'TPO Dashboard',
  [Roles.RECRUITER]: 'Recruiter Dashboard',
  [Roles.DEAN]: 'College Dashboard',
  [Roles.STUDENT]: 'Student Dashboard',
  [Roles.HR_MANAGER]: 'Company Dashboard',
};

const _nav = (userRole) => [
  {
    component: CNavItem,
    name: dashboardNames[userRole] || 'Dashboard', // Dynamic dashboard name
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
    requiredRoles: [Roles.PLACEMENT_OFFICER, Roles.SUPER_ADMIN, Roles.RECRUITER, Roles.COLLEGE, Roles.STUDENT, Roles.HR_MANAGER],
  },
  
  {
    component: CNavItem,
    name: 'CollegeProfile',
    to: '/dashboard/college-profile',
    icon: <CIcon icon={cilBuilding} customClassName="nav-icon" />,
    requiredRoles: [Roles.PLACEMENT_OFFICER],
  },
  
  {
    component: CNavItem,
    name: 'Colleges',
    to: '/dashboard/colleges-list',
    icon: <CIcon icon={ cilSchool} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN, Roles.COLLEGE],
  },
  {
    component: CNavItem,
    name: 'Courses',
    to: '/dashboard/course-list',
    icon: <CIcon icon={cilEducation} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN, Roles.PLACEMENT_OFFICER],
  },
  {
    component: CNavItem,
    name: 'Companies',
    to: '/dashboard/companies-list',
    icon: <CIcon icon={cilIndustry} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN],
  },
  {
    component: CNavItem,
    name: 'Users',
    to: '/dashboard/users-list',
    icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN],
  },
  {
    component: CNavItem,
    name: 'Students',
    to: '/dashboard/Students-list',
    icon: <CIcon icon={ cilUserFollow} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN, Roles.PLACEMENT_OFFICER],
  },
].filter(item => item.requiredRoles.includes(userRole)); // Filter based on user role

export default _nav;
