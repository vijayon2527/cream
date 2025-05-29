// import { element } from 'prop-types'
import React from 'react'
import Roles from '../common/Roles'


const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const TpoDashboard = React.lazy(() => import('../Institutions/TpoDashboard'))
const RecruiterDashboard = React.lazy(() => import('../Companies/CompanyDashboard'))
const StudentDashboard = React.lazy(() => import('../Student/StudentDashboard'))
const RoleList =React.lazy(() => import('../users/RoleList'))
const UserList = React.lazy(() => import('../users/UserList'));
const CollegeCourses = React.lazy(() => import('./Colleges/CollegeCourses'));
const StudentList = React.lazy(() => import('./Students/StudentList'));
const CompanyProfile = React.lazy(() => import('./Companies/CompanyProfile'));
const AdminAssessment = React.lazy(() => import('../Assessments/AdminAssessment'));
const ChangePassword = React.lazy(() => import('../pages/ChangePassword'));
const NotificationsPage = React.lazy(() => import('../Assessments/NotificationPage'));
const StudentAssessments = React.lazy(() => import('../Assessments/StudentAssessment'));
const CollegeCourseStudentResults = React.lazy(() => import('../Results/AdminResults'));
const CollegeDetail = React.lazy(() => import('./Colleges/CollegeDetails'));
const CollegeProfileUpdate = React.lazy(() => import('./Colleges/CollegeProfile'));
const InternShipsList = React.lazy(() => import('./Colleges/TpoInternShipsList'));
const InternshipList = React.lazy(() => import('../Internships/InternshipList'));
const ApplicantDetail = React.lazy(() => import('../Internships/ApplicantDetail'));
const StudentProfile = React.lazy(() => import('../Assessments/StudentProfile'));
const SuperCompanyDetails = React.lazy(() => import('./Companies/SuperAdminCompanyDetail'));

const CollegeList = React.lazy(() => import('./Colleges/CollegeList'));
const CourseList = React.lazy(() => import('./courses/CourseList'));
const CompanyList = React.lazy(() => import('./Companies/CompanyList'));
const Assessments = React.lazy(() => import('../Assessments/AssessmentList'));
const CreateQuestion = React.lazy(() => import('../Assessments/CreateQuestion '));
const QuestionPaper = React.lazy(() => import('../Assessments/QuestionPaper'));
const Results = React.lazy(() => import('../Assessments/Results'));
const TpoAssessment = React.lazy(() => import('../Assessments/TpoAssessment'));
const RecruiterAssessmentResults = React.lazy(() => import('../Results/CompanyResult'));
const AdminCollegeDetails = React.lazy(() => import('./Colleges/AdminCollegeDetails'));
const StudentsList = React.lazy(() => import('./Students/StudentsList'));
const CompanyCollegeList = React.lazy(() => import('./Companies/CompanyCollegeList'));
const Applications = React.lazy(() => import('../Internships/Applications'));
const TopInternships = React.lazy(() => import('./Colleges/TpoInternShipsList'));
const CompanyProfileUpdate = React.lazy(() => import('./Companies/CompanyProfileUpdate'));
const CompanyDetails = React.lazy(() => import('./Companies/SuperAdminCompanyDetail'));
const AdminApplicantList = React.lazy(() => import('./Companies/SuperAdminApplications'));
const SuperAdminInternshipList = React.lazy(() => import('./Companies/SuperAdminInternship'));
const StudentUpdate = React.lazy(() => import('./Students/StudentUpdate'));



const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/admindashboard', name: 'Dashboard', element: Dashboard },
  { path: '/tpodashboard', name: 'TpoDashboard', element: TpoDashboard },
  { path: '/recruiterdashboard', name: 'CompanyDashboard', element: RecruiterDashboard },
  { path: '/studentdashboard', name: 'StudentDashboard', element: StudentDashboard },
  { 
    path: '/dashboard/users-list/', 
    name: 'UserList', 
    element: UserList ,
    requiredRoles: [
      Roles.SUPER_ADMIN,
    ] 
  },
  { 
    path: '/dashboard/companies-list', 
    name: 'companies list', 
    element: CompanyList, 
    requiredRoles: [
      Roles.VIEW_DEPARTMENT,
    ] 
  },
  { 
    path: '/dashboard/company-details/:companyId', 
    name: 'companies list', 
    element: SuperCompanyDetails, 
    requiredRoles: [
      Roles.VIEW_DEPARTMENT,
    ] 
  },  
  { 
    path: '/dashboard/student-update', 
    name: 'StudentUpdate', 
    element: StudentUpdate, 
    requiredRoles: [
      Roles.VIEW_ROLE,
    ] 
  },
  { 
    path: '/dashboard/student-update', 
    name: 'company companies', 
    element: CompanyCollegeList, 
    requiredRoles: [
      Roles.VIEW_DEPARTMENT,
    ] 
  },
  { 
    path: '/dashboard/companies-profile', 
    name: 'companies profile', 
    element: CompanyProfile, 
    requiredRoles: [
      Roles.VIEW_DEPARTMENT,
    ] 
  },
  { 
    path: '/dashboard/companies-profile-update', 
    name: 'companies-profile', 
    element: CompanyProfileUpdate, 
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
    path: '/dashboard/colleges-list', 
    name: 'course category list', 
    element:CollegeList, 
    requiredRoles: [
      Roles.VIEW_ROLE,
    ] 
  },
  { 
    path: '/dashboard/colleges-details/:collegeId', 
    name: 'course college details', 
    element:AdminCollegeDetails, 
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
  },
  { 
   
    path: '/dashboard/students-list', 
    name: 'students list', 
    element: StudentsList, 
    requiredRoles: [
      Roles.VIEW_ROLE,
    ] 
  },
  { 
    path: '/dashboard/college-profile', 
    name: 'college profile', 
    element: CollegeDetail, 
    requiredRoles: [
      Roles.VIEW_DEPARTMENT,
    ] 
  },
  { 
    path: '/dashboard/college-profile-update', 
    name: 'college profile', 
    element: CollegeProfileUpdate, 
    requiredRoles: [
      Roles.VIEW_DEPARTMENT,
    ] 
  },
  { 
   
    path: '/dashboard/student-list', 
    name: 'students list', 
    element: StudentList, 
    requiredRoles: [
      Roles.VIEW_ROLE,
    ] 
  },
  { 
    path: '/dashboard/colleges/college-courses', 
    name: 'college courses', 
    element: CollegeCourses, 
    requiredRoles: [
      Roles.VIEW_ROLE,
    ] 
  },
  {
  path: '/dashboard/assessment', 
  name: 'Assessment', 
  element:Assessments, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/internships', 
  name: 'Internship', 
  element:InternshipList, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/tpo-internships', 
  name: 'Internship', 
  element:TopInternships, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/applications', 
  name: 'Applications', 
  element:Applications, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/company-colleges', 
  name: 'Applications', 
  element:CompanyCollegeList, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: 'dashboard/company-details/:id', 
  name: 'company details', 
  element:CompanyDetails, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/applicant-details/:id', 
  name: 'Applicant Detail', 
  element:ApplicantDetail, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/superadmin-applicants', 
  name: 'Superadmin Applicants', 
  element:AdminApplicantList, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/superadmin-internships', 
  name: 'internships', 
  element:SuperAdminInternshipList, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/results', 
  name: 'Results', 
  element: Results, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/placementofficerassessment', 
  name: 'TpoAssessment', 
  element:TpoAssessment, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/adminassessment', 
  name: 'AdminAssessment', 
  element:AdminAssessment, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},
{
  path: '/dashboard/changepassword', 
  name: 'ChangePassword', 
  element:ChangePassword, 
  requiredRoles: [
    Roles.VIEW_ROLE,
  ] 
},

{
  path: 'dashboard/notifications',
  name: 'Notifications',
  element: NotificationsPage,
  requiredRoles: [
    Roles.VIEW_ROLE,
  ]
},

{
  path: '/dashboard/student-assessment',
  name: 'Assessment',
  element: StudentAssessments,
  requiredRoles: [
    Roles.VIEW_ROLE,
  ]
},
{
  path: '/dashboard/student-profile',
  name: 'Profile',
  element: StudentProfile,
  requiredRoles: [
    Roles.VIEW_ROLE,
  ]
},


{
  path: '/dashboard/companystudentresults',
  name: 'Recruiter Results',
  element: RecruiterAssessmentResults,
  requiredRoles: [
    Roles.VIEW_ROLE,
  ]
},

{
  path: '/dashboard/adminstudentresults',
  name: 'Admin Results',
  element: CollegeCourseStudentResults,
  requiredRoles: [
    Roles.VIEW_ROLE,
  ]
},

{
  path: '/dashboard/internships',
  name: 'InternShips',
  element: InternShipsList,
  requiredRoles: [
    Roles.VIEW_ROLE,
  ]
}


]

export default routes