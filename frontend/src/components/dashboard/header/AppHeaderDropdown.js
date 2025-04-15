// import React, { useContext } from 'react'
// import {
//   CAvatar,
//   CDropdown,
//   CDropdownDivider,
//   CDropdownHeader,
//   CDropdownItem,
//   CDropdownMenu,
//   CDropdownToggle,
// } from '@coreui/react'
// import {
//   cilLockLocked,
//   cilUser,
//   cilAccountLogout
// } from '@coreui/icons'
// import CIcon from '@coreui/icons-react'
// import { Link } from 'react-router-dom'
// import avatar8 from './../../../assets/images/avatars/8.jpg'
// import AuthContext from '../../context/AuthContext'
// import Roles from '../../common/Roles'  // ✅ Correct path

// const AppHeaderDropdown = () => {
//   const { logoutUser, user } = useContext(AuthContext)

//   // Determine the correct profile route
//   const profileRoute =
//     user?.role === Roles.RECRUITER
//       ? '/dashboard/companies-profile'
//       : '/dashboard/college-profile'

//   return (
//     <CDropdown variant="nav-item">
//       <CDropdownToggle placement="bottom-end" className="py-0 pe-0" caret={false}>
//         <CAvatar src={avatar8} size="md" />
//       </CDropdownToggle>
//       <CDropdownMenu className="pt-0" placement="bottom-end">
//         <CDropdownHeader className="bg-body-secondary fw-semibold mb-2">Account</CDropdownHeader>

//         <Link to={profileRoute} style={{ textDecoration: 'none', color: 'inherit' }}>
//           <CDropdownItem>
//             <CIcon icon={cilUser} className="me-2" />
//             Profile
//           </CDropdownItem>
//         </Link>

//         <Link to="/change-password" style={{ textDecoration: 'none', color: 'inherit' }}>
//           <CDropdownItem>
//             <CIcon icon={cilLockLocked} className="me-2" />
//             Change Password
//           </CDropdownItem>
//         </Link>

//         <CDropdownDivider />

//         <CDropdownItem href="#" onClick={logoutUser}>
//           <CIcon icon={cilAccountLogout} className="me-2" />
//           Logout
//         </CDropdownItem>
//       </CDropdownMenu>
//     </CDropdown>
//   )
// }

// export default AppHeaderDropdown


import React, { useContext } from 'react'
import {
  CAvatar,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'
import {
  cilLockLocked,
  cilUser,
  cilAccountLogout
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { Link } from 'react-router-dom';
import avatar8 from './../../../assets/images/avatars/8.jpg'
import AuthContext from '../../context/AuthContext'

const AppHeaderDropdown = () => {
  let { user, logoutUser } = useContext(AuthContext);

  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle placement="bottom-end" className="py-0 pe-0" caret={false}>
        <CAvatar src={avatar8} size="md" />
      </CDropdownToggle>
      <CDropdownMenu className="pt-0" placement="bottom-end">
        <CDropdownHeader className="bg-body-secondary fw-semibold mb-2">Account</CDropdownHeader>
        <CDropdownItem>
          <Link to="/dashboard/users-profile" style={{ textDecoration: 'none', color: 'black' }}>
            <CIcon icon={cilUser} className="me-2" />
            Profile
          </Link>
        </CDropdownItem>
        <CDropdownDivider />
        <CDropdownItem href="/dashboard/changepassword">
          <CIcon icon={cilLockLocked} className="me-2" />
          Change Password
        </CDropdownItem>
        <CDropdownItem href="#" onClick={logoutUser}>
          <CIcon icon={cilAccountLogout} className="me-2" />
          Logout
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
