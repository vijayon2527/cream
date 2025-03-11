// import React, { useState, useEffect } from "react";
// import axiosInstance from "../../utils/axiosInstance";
// import {
//   CButton,
//   CContainer,
//   CForm,
//   CFormInput,
//   CFormSelect,
//   CFormLabel
// } from "@coreui/react";

// const RegistrationForm = () => {
//   const [formData, setFormData] = useState({
//     first_name: "",
//     last_name: "",
//     email: "",
//     password: "",
//     confirm_password: "",
//     user_type: "",  // Updated: Ensure correct user type format
//     department_id: "", // Optional
//     role_id: "" // Optional
//   });

//   const [errors, setErrors] = useState({});
//   const [successMessage, setSuccessMessage] = useState("");
//   const [departments, setDepartments] = useState([]);
//   const [roles, setRoles] = useState([]);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     // Fetch Departments
//     axiosInstance.get("api/departments/")
//       .then((res) => setDepartments(res.data))
//       .catch((err) => console.error("Error fetching departments:", err));

//     // Fetch Roles
//     axiosInstance.get("api/users/role-list/")
//       .then((res) => setRoles(res.data))
//       .catch((err) => console.error("Error fetching roles:", err));
//   }, []);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData({ ...formData, [name]: value });
//     setErrors({ ...errors, [name]: "" });
//   };

//   const validateForm = () => {
//     const newErrors = {};

//     if (!formData.first_name) newErrors.first_name = "This field is required.";
//     if (!formData.last_name) newErrors.last_name = "This field is required.";
//     if (!formData.email) newErrors.email = "This field is required.";
//     else if (!/\S+@\S+\.\S+/.test(formData.email))
//       newErrors.email = "Please enter a valid email address.";
//     if (!formData.password) newErrors.password = "This field is required.";
//     else if (formData.password.length < 6)
//       newErrors.password = "Password must be at least 6 characters long.";
//     if (formData.password !== formData.confirm_password)
//       newErrors.confirm_password = "Passwords do not match.";
//     if (!formData.user_type) newErrors.user_type = "Please select a user type.";
    
//     return newErrors;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setErrors({});
//     setLoading(true);

//     const validationErrors = validateForm();
//     if (Object.keys(validationErrors).length > 0) {
//       setErrors(validationErrors);
//       setLoading(false);
//       return;
//     }

//     // Create request payload
//     const payload = { ...formData };

//     // Remove empty values
//     if (!payload.department_id) delete payload.department_id;
//     if (!payload.role_id) delete payload.role_id;

//     console.log("Submitting Form Data:", payload);

//     try {
//       await axiosInstance.post("api/users/register/", payload);
//       setSuccessMessage("User registered successfully!");
//       setFormData({
//         first_name: "",
//         last_name: "",
//         email: "",
//         password: "",
//         confirm_password: "",
//         user_type: "",
//         department_id: "",
//         role_id: ""
//       });
//     } catch (error) {
//       if (error.response && error.response.data) {
//         setErrors(error.response.data);
//       } else {
//         setErrors({ general: "An unexpected error occurred. Please try again later." });
//       }
//     }
//     setLoading(false);
//   };

//   return (
//     <CContainer>
//       <CForm onSubmit={handleSubmit} noValidate>
//         <CFormLabel>First Name *</CFormLabel>
//         <CFormInput
//           type="text"
//           name="first_name"
//           value={formData.first_name}
//           placeholder="First Name"
//           onChange={handleInputChange}
//           required
//         />
//         {errors.first_name && <span className="text-danger">{errors.first_name}</span>}

//         <CFormLabel>Last Name *</CFormLabel>
//         <CFormInput
//           type="text"
//           name="last_name"
//           value={formData.last_name}
//           placeholder="Last Name"
//           onChange={handleInputChange}
//           required
//         />
//         {errors.last_name && <span className="text-danger">{errors.last_name}</span>}

//         <CFormLabel>Email (Username) *</CFormLabel>
//         <CFormInput
//           type="email"
//           name="email"
//           value={formData.email}
//           placeholder="Enter Your Email"
//           onChange={handleInputChange}
//           required
//         />
//         {errors.email && <span className="text-danger">{errors.email}</span>}

//         <CFormLabel>Password *</CFormLabel>
//         <CFormInput
//           type="password"
//           name="password"
//           value={formData.password}
//           placeholder="Password"
//           onChange={handleInputChange}
//           required
//         />
//         {errors.password && <span className="text-danger">{errors.password}</span>}

//         <CFormLabel>Confirm Password *</CFormLabel>
//         <CFormInput
//           type="password"
//           name="confirm_password"
//           value={formData.confirm_password}
//           placeholder="Confirm Password"
//           onChange={handleInputChange}
//           required
//         />
//         {errors.confirm_password && <span className="text-danger">{errors.confirm_password}</span>}

//         <CFormLabel>User Type *</CFormLabel>
//         <CFormSelect name="user_type" value={formData.user_type} onChange={handleInputChange}>
//           <option value="">Select Role</option>
//           <option value="SUPER_ADMIN">Super Admin</option>
//           <option value="PLACEMENT_OFFICER">Placement Officer</option>
//           <option value="RECRUITER">Recruiter</option>
//           <option value="COLLEGE">College</option>
//           <option value="STUDENT">Student</option>
//           <option value="COMPANY">Company</option>
//         </CFormSelect>
//         {errors.user_type && <span className="text-danger">{errors.user_type}</span>}

//         <CFormLabel>Department (Optional)</CFormLabel>
//         <CFormSelect name="department_id" value={formData.department_id} onChange={handleInputChange}>
//           <option value="">Select Department</option>
//           {departments.map((dept) => (
//             <option key={dept.id} value={dept.id}>{dept.name}</option>
//           ))}
//         </CFormSelect>

//         <CFormLabel>Role (Optional)</CFormLabel>
//         <CFormSelect name="role_id" value={formData.role_id} onChange={handleInputChange}>
//           <option value="">Select Role</option>
//           {roles.map((role) => (
//             <option key={role.id} value={role.id}>{role.name}</option>
//           ))}
//         </CFormSelect>

//         {successMessage && <div className="text-success mt-2">{successMessage}</div>}
//         {errors.general && <div className="text-danger mt-2">{errors.general}</div>}

//         <CButton type="submit" color="primary" className="w-100 mt-3" disabled={loading}>
//           {loading ? "Submitting..." : "Register"}
//         </CButton>
//       </CForm>
//     </CContainer>
//   );
// };

// export default RegistrationForm;



import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import {
  CButton,
  CContainer,
  CForm,
  CFormInput,
  CFormSelect,
  CFormLabel,
} from "@coreui/react";

const RegistrationForm = () => {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm_password: "",
    user_type: "",
    role: "",
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleLoading, setRoleLoading] = useState(false);  // State for role loading
  const [roleError, setRoleError] = useState(null);  // State for role fetching error

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: "" });

    // When `user_type` changes, fetch roles
    if (name === "user_type") {
      setFilteredRoles([]);
      setFormData((prev) => ({ ...prev, role: "" })); // Reset role selection
      fetchRoles(value); // Fetch roles based on selected user_type
    }
  };

  // Fetch roles from backend
  const fetchRoles = async (userType) => {
    setRoleLoading(true);
    setRoleError(null);
    try {
      const response = await axiosInstance.get(`/api/users/role-list/${userType}/`);
      setFilteredRoles(response.data);
    } catch (error) {
      setRoleError("Failed to load roles. Please try again later.");
    }
    setRoleLoading(false);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.first_name) newErrors.first_name = "This field is required.";
    if (!formData.last_name) newErrors.last_name = "This field is required.";
    if (!formData.email) newErrors.email = "This field is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Please enter a valid email address.";
    if (!formData.password) newErrors.password = "This field is required.";
    else if (formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters.";
    if (formData.password !== formData.confirm_password)
      newErrors.confirm_password = "Passwords do not match.";
    if (!formData.user_type) newErrors.user_type = "Please select a user type.";
    if (filteredRoles.length > 0 && !formData.role)
      newErrors.role = "Please select a role.";

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoading(false);
      return;
    }

    const payload = { ...formData };
    if (!payload.role) delete payload.role;

    try {
      await axiosInstance.post("api/users/register/", payload);
      setSuccessMessage("User registered successfully!");
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        confirm_password: "",
        user_type: "",
        role: "",
      });
    } catch (error) {
      if (error.response && error.response.data) {
        setErrors(error.response.data);
      } else {
        setErrors({ general: "An unexpected error occurred. Please try again." });
      }
    }
    setLoading(false);
  };

  return (
    <CContainer>
      <CForm onSubmit={handleSubmit} noValidate>
        <CFormLabel>First Name *</CFormLabel>
        <CFormInput
          type="text"
          name="first_name"
          value={formData.first_name}
          onChange={handleInputChange}
          required
        />
        {errors.first_name && <span className="text-danger">{errors.first_name}</span>}

        <CFormLabel>Last Name *</CFormLabel>
        <CFormInput
          type="text"
          name="last_name"
          value={formData.last_name}
          onChange={handleInputChange}
          required
        />
        {errors.last_name && <span className="text-danger">{errors.last_name}</span>}

        <CFormLabel>Email (Username) *</CFormLabel>
        <CFormInput
          type="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          required
        />
        {errors.email && <span className="text-danger">{errors.email}</span>}

        <CFormLabel>Password *</CFormLabel>
        <CFormInput
          type="password"
          name="password"
          value={formData.password}
          onChange={handleInputChange}
          required
        />
        {errors.password && <span className="text-danger">{errors.password}</span>}

        <CFormLabel>Confirm Password *</CFormLabel>
        <CFormInput
          type="password"
          name="confirm_password"
          value={formData.confirm_password}
          onChange={handleInputChange}
          required
        />
        {errors.confirm_password && <span className="text-danger">{errors.confirm_password}</span>}

        <CFormLabel>User Type *</CFormLabel>
        <CFormSelect
          name="user_type"
          value={formData.user_type}
          onChange={handleInputChange}
          required
        >
          <option value="">Select User Type</option>
          <option value="COMPANY">Company</option>
          <option value="COLLEGE">College</option>
          <option value="PLATFORM">Platform</option>
        </CFormSelect>
        {errors.user_type && <span className="text-danger">{errors.user_type}</span>}

        {roleLoading && <div>Loading roles...</div>}
        {roleError && <div className="text-danger">{roleError}</div>}

        {filteredRoles.length > 0 && (
          <>
            <CFormLabel>Role *</CFormLabel>
            <CFormSelect
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              required
            >
              <option value="">Select Role</option>
              {filteredRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </CFormSelect>
            {errors.role && <span className="text-danger">{errors.role}</span>}
          </>
        )}

        {successMessage && <div className="text-success mt-2">{successMessage}</div>}
        {errors.general && <div className="text-danger mt-2">{errors.general}</div>}

        <CButton type="submit" color="primary" className="w-100 mt-3" disabled={loading}>
          {loading ? "Submitting..." : "Register"}
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default RegistrationForm;
