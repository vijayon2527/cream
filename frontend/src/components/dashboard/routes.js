// import { element } from 'prop-types'
import React from 'react'
import Roles from '../common/Roles'
const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const DepartmentList =React.lazy(() => import('../users/DepartmentList'))
const RoleList =React.lazy(() => import('../users/RoleList'))
const UserList = React.lazy(() => import('../users/UserList'));

const CourseCategoryList = React.lazy(() => import('./courses/categories/CourseCategoryList'));
const CourseList = React.lazy(() => import('./courses/CourseList'));

const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  { 
    path: '/dashboard/users-list/', 
    name: 'UserList', 
    element: UserList ,
    requiredRoles: [
      Roles.SUPER_ADMIN,
    ] 
  },
  { 
    path: '/dashboard/department-list', 
    name: 'deprtment list', 
    element: DepartmentList, 
    requiredRoles: [
      Roles.VIEW_DEPARTMENT,
    ] 
  },
  { 
    path: '/dashboard/roles-list', 
    name: 'roles list', 
    element: RoleList, 
    requiredRoles: [
      Roles.VIEW_ROLE,
    ] 
  },
  { 
    path: '/dashboard/course-category-list', 
    name: 'course category list', 
    element: CourseCategoryList, 
    requiredRoles: [
      Roles.VIEW_ROLE,
    ] 
  },
  { 
    path: '/dashboard/course-list', 
    name: 'course list', 
    element: CourseList, 
    requiredRoles: [
      Roles.VIEW_ROLE,
    ] 
  }
]

export default routes
