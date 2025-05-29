import React from 'react';
import { useLocation } from 'react-router-dom';

import CIcon from '@coreui/icons-react';
import { 
  cilSpeedometer, 
  cilBuilding,
  cilSchool,
  cilBook,
  cilShieldAlt,
  cilEducation, 
  cilIndustry,
  cilUser,
  cilUserFollow,
  cilBriefcase,
  cilLibraryAdd,
  cilChart,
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

// Define navigation items for different roles
const adminNavItems = [
  {
    component: CNavItem,
    name: 'Colleges',
    to: '/dashboard/colleges-list',
    icon: <CIcon icon={cilBuilding} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN],
  },
  {
    component: CNavItem,
    name: 'Courses',
    to: '/dashboard/course-list',
    icon: <CIcon icon={cilBook} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN],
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
    name: 'StudentsList',
    to: '/dashboard/students-list',
    icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN],
  },
  {
    component: CNavItem,
    name: 'Assessments',
    to: '/dashboard/adminassessment',
    icon: <CIcon icon={cilShieldAlt} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN],
  },
  {
    component: CNavItem,
    name: 'Internships',
    to: '/dashboard/superadmin-internships',
    icon: <CIcon icon={cilShieldAlt} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN],
  },
  {
    component: CNavItem,
    name: 'Applicants',
    to: '/dashboard/superadmin-applicants',
    icon: <CIcon icon={cilShieldAlt} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN],
  },

  {
    component: CNavItem,
    name: 'Results',
    to: '/dashboard/adminstudentresults',
    icon: <CIcon icon={cilChart} customClassName="nav-icon" />,
    requiredRoles: [Roles.SUPER_ADMIN],
  },
];

const placementOfficerNavItems = [
  {
    component: CNavItem,
    name: 'College Profile',
    to: '/dashboard/college-profile',
    icon: <CIcon icon={cilBuilding} customClassName="nav-icon" />,
    requiredRoles: [Roles.PLACEMENT_OFFICER],
  },
  {
    component: CNavItem,
    name: 'Courses',
    to: '/dashboard/colleges/college-courses',
    icon: <CIcon icon={cilBook} customClassName="nav-icon" />,
    requiredRoles: [Roles.PLACEMENT_OFFICER],
  },
  {
    component: CNavItem,
    name: 'Students',
    to: '/dashboard/student-list',
    icon: <CIcon icon={cilUser} customClassName="nav-icon" />, // user icon
    requiredRoles: [Roles.PLACEMENT_OFFICER],
  },
  {
    component: CNavItem,
    name: 'Internships',
    to: '/dashboard/tpo-internships',
    icon: <CIcon icon={cilBriefcase} customClassName="nav-icon" />, // briefcase for internships
    requiredRoles: [Roles.PLACEMENT_OFFICER],
  },
  {
    component: CNavItem,
    name: 'Assessment',
    to: '/dashboard/placementofficerassessment',
    icon: <CIcon icon={cilLibraryAdd} customClassName="nav-icon" />, // clipboard/assessment icon
    requiredRoles: [Roles.PLACEMENT_OFFICER],
  },
  {
    component: CNavItem,
    name: 'Results',
    to: '/dashboard/results',
    icon: <CIcon icon={cilChart} customClassName="nav-icon" />, // chart icon for results
    requiredRoles: [Roles.PLACEMENT_OFFICER],
  },
];

// Define recruiter-specific navigation items
const recruiterNavItems = [
  {
    component: CNavItem,
    name: 'Company Profile',
    to: '/dashboard/companies-profile',
    icon: <CIcon icon={cilIndustry} customClassName="nav-icon" />,
    requiredRoles: [Roles.RECRUITER],
  },
  {
    component: CNavItem,
    name: 'Colleges',
    to: '/dashboard/company-colleges',
    icon: <CIcon icon={cilBuilding} customClassName="nav-icon" />,
    requiredRoles: [Roles.RECRUITER],
  },
  {
    component: CNavItem,
    name: 'Assessment',
    to: '/dashboard/assessment',
    icon: <CIcon icon={cilLibraryAdd} customClassName="nav-icon" />,
    requiredRoles: [Roles.RECRUITER],
  },
  {
    component: CNavItem,
    name: 'Internships',
    to: '/dashboard/internships',
    icon: <CIcon icon={cilBriefcase} customClassName="nav-icon" />,
    requiredRoles: [Roles.RECRUITER],
  },
  {
    component: CNavItem,
    name: 'Applications',
    to: '/dashboard/applications',
    icon: <CIcon icon={cilShieldAlt} customClassName="nav-icon" />,
    requiredRoles: [Roles.RECRUITER],
  },
  {
  component: CNavItem,
  name: 'Results',
  to: '/dashboard/companystudentresults',
  icon: <CIcon icon={cilChart} customClassName="nav-icon" />,
  requiredRoles: [Roles.RECRUITER],
},
{
  component: CNavItem,
  name: 'Profile',
  to: '/dashboard/student-profile',
  icon: <CIcon icon={cilShieldAlt} customClassName="nav-icon" />,
  requiredRoles: [Roles.STUDENT],
},
{
  component: CNavItem,
  name: 'Assessments',
  to: '/dashboard/student-assessment',
  icon: <CIcon icon={cilLibraryAdd} customClassName="nav-icon" />,
  requiredRoles: [Roles.STUDENT],
}
];

// Combine nav items based on user role
const _nav = (userRole) => {
  const location = useLocation();

  const addOnClick = (items) =>
    items.map((item) => ({
      ...item,
      onClick: () => {
        // if the current location is the same as the item's destination, reload the page
        if (location.pathname === item.to) {
          window.location.reload();
        }
      },
    }));

  const navItems = [
    // Dynamic dashboard name based on user role
    {
      component: CNavItem,
      name: dashboardNames[userRole] || 'TpoDashboard',
      to: '/tpodashboard',
      icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
      requiredRoles: [Roles.PLACEMENT_OFFICER],
    },
    {
      component: CNavItem,
      name: dashboardNames[userRole] || 'Dashboard',
      to: '/admindashboard',
      icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
      requiredRoles: [Roles.SUPER_ADMIN],
    },
    {
      component: CNavItem,
      name: dashboardNames[userRole] || 'RecruiterDashboard',
      to: '/recruiterdashboard',
      icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
      requiredRoles: [Roles.RECRUITER],
    },
    {
      component: CNavItem,
      name: dashboardNames[userRole] || 'StudentDashboard',
      to: '/studentdashboard',
      icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
      requiredRoles: [Roles.STUDENT],
    },
    ...addOnClick(adminNavItems.filter((item) => item.requiredRoles.includes(userRole))),
    ...addOnClick(placementOfficerNavItems.filter((item) => item.requiredRoles.includes(userRole))),
    ...addOnClick(recruiterNavItems.filter((item) => item.requiredRoles.includes(userRole))),
  ];


  return navItems;
};

export default _nav;