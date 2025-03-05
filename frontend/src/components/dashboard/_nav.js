import React from 'react'
import CIcon from '@coreui/icons-react'
import {cilStar, cilSpeedometer, cilBuilding, cilShieldAlt,cilGroup, cilBook} from '@coreui/icons';
import { CNavGroup, CNavItem } from '@coreui/react'
import Permissions from '../common/Permissions';

const _nav = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
    badge: {
      color: 'info',
      text: 'NEW',
    },
  },
  {
    component: CNavItem,
    name: 'Users',
    to: 'dashboard/users-list',
    icon: <CIcon icon={cilGroup} customClassName="nav-icon" />,
    requiredPermissions: [
      Permissions.VIEW_USER,
    ],
  },
  {
    component: CNavItem,
    name: 'Departments',
    to: '/dashboard/department-list',
    icon:<CIcon icon={cilBuilding} customClassName="nav-icon" />,
    requiredPermissions: [
      Permissions.VIEW_DEPARTMENT,
    ]
  },
  {
    component: CNavItem,
    name: 'Roles',
    to: '/dashboard/roles-list',
    icon:<CIcon icon={cilShieldAlt} customClassName="nav-icon" />,
    requiredPermissions: [
      Permissions.VIEW_ROLE,
    ],
  },
  {
    component: CNavItem,
    name: 'Course Categories',
    to: '/dashboard/course-category-list',
    icon:<CIcon icon={cilBook} customClassName="nav-icon" />,
    requiredPermissions: [
      Permissions.VIEW_COURSE_CATEGORY,
    ],
  },
  {
    component: CNavItem,
    name: 'Courses',
    to: '/dashboard/course-list',
    icon:<CIcon icon={cilBook} customClassName="nav-icon" />,
    requiredPermissions: [
      Permissions.VIEW_COURSE,
    ],
  },
]

export default _nav
