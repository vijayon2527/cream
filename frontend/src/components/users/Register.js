// import React, { useState, useEffect } from "react";
// import axiosInstance from "../../utils/axiosInstance";
// import {
//   CButton,
//   CContainer,
//   CForm,
//   CFormInput,
//   CFormSelect,
//   CFormLabel,
// } from "@coreui/react";

// const RegistrationForm = () => {
//   const [formData, setFormData] = useState({
//     first_name: "",
//     last_name: "",
//     email: "",
//     password: "",
//     confirm_password: "",
//     user_type: "",
//     role: "",
//   });

//   const [errors, setErrors] = useState({});
//   const [successMessage, setSuccessMessage] = useState("");
//   const [filteredRoles, setFilteredRoles] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [roleLoading, setRoleLoading] = useState(false);  // State for role loading
//   const [roleError, setRoleError] = useState(null);  // State for role fetching error

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData({ ...formData, [name]: value });
//     setErrors({ ...errors, [name]: "" });

//     // When `user_type` changes, fetch roles
//     if (name === "user_type") {
//       setFilteredRoles([]);
//       setFormData((prev) => ({ ...prev, role: "" })); // Reset role selection
//       fetchRoles(value); // Fetch roles based on selected user_type
//     }
//   };

//   // Fetch roles from backend
//   const fetchRoles = async (userType) => {
//     setRoleLoading(true);
//     setRoleError(null);
//     try {
//       const response = await axiosInstance.get(`/api/users/role-list/${userType}/`);
//       setFilteredRoles(response.data);
//     } catch (error) {
//       setRoleError("Failed to load roles. Please try again later.");
//     }
//     setRoleLoading(false);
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
//       newErrors.password = "Password must be at least 6 characters.";
//     if (formData.password !== formData.confirm_password)
//       newErrors.confirm_password = "Passwords do not match.";
//     if (!formData.user_type) newErrors.user_type = "Please select a user type.";
//     if (filteredRoles.length > 0 && !formData.role)
//       newErrors.role = "Please select a role.";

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

//     const payload = { ...formData };
//     if (!payload.role) delete payload.role;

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
//         role: "",
//       });
//     } catch (error) {
//       if (error.response && error.response.data) {
//         setErrors(error.response.data);
//       } else {
//         setErrors({ general: "An unexpected error occurred. Please try again." });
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
//           onChange={handleInputChange}
//           required
//         />
//         {errors.first_name && <span className="text-danger">{errors.first_name}</span>}

//         <CFormLabel>Last Name *</CFormLabel>
//         <CFormInput
//           type="text"
//           name="last_name"
//           value={formData.last_name}
//           onChange={handleInputChange}
//           required
//         />
//         {errors.last_name && <span className="text-danger">{errors.last_name}</span>}

//         <CFormLabel>Email (Username) *</CFormLabel>
//         <CFormInput
//           type="email"
//           name="email"
//           value={formData.email}
//           onChange={handleInputChange}
//           required
//         />
//         {errors.email && <span className="text-danger">{errors.email}</span>}

//         <CFormLabel>Password *</CFormLabel>
//         <CFormInput
//           type="password"
//           name="password"
//           value={formData.password}
//           onChange={handleInputChange}
//           required
//         />
//         {errors.password && <span className="text-danger">{errors.password}</span>}

//         <CFormLabel>Confirm Password *</CFormLabel>
//         <CFormInput
//           type="password"
//           name="confirm_password"
//           value={formData.confirm_password}
//           onChange={handleInputChange}
//           required
//         />
//         {errors.confirm_password && <span className="text-danger">{errors.confirm_password}</span>}

//         <CFormLabel>User Type *</CFormLabel>
//         <CFormSelect
//           name="user_type"
//           value={formData.user_type}
//           onChange={handleInputChange}
//           required
//         >
//           <option value="">Select User Type</option>
//           <option value="COMPANY">Company</option>
//           <option value="COLLEGE">College</option>
//           <option value="PLATFORM">Platform</option>
//         </CFormSelect>
//         {errors.user_type && <span className="text-danger">{errors.user_type}</span>}

//         {roleLoading && <div>Loading roles...</div>}
//         {roleError && <div className="text-danger">{roleError}</div>}

//         {filteredRoles.length > 0 && (
//           <>
//             <CFormLabel>Role *</CFormLabel>
//             <CFormSelect
//               name="role"
//               value={formData.role}
//               onChange={handleInputChange}
//               required
//             >
//               <option value="">Select Role</option>
//               {filteredRoles.map((role) => (
//                 <option key={role} value={role}>
//                   {role}
//                 </option>
//               ))}
//             </CFormSelect>
//             {errors.role && <span className="text-danger">{errors.role}</span>}
//           </>
//         )}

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
import { toast } from 'react-toastify';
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
    college: "",
    role: "",
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [colleges, setColleges] = useState([]);
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleLoading, setRoleLoading] = useState(false);
  const [collegeLoading, setCollegeLoading] = useState(false);
  const [roleError, setRoleError] = useState(null);

  useEffect(() => {
    fetchColleges();
  }, []);

  const fetchColleges = async () => {
    setCollegeLoading(true);
    try {
      const response = await axiosInstance.get("/api/instutions/colleges/");
      setColleges(response.data);
    } catch (error) {
      console.error("Failed to fetch colleges:", error);
    }
    setCollegeLoading(false);
  };
  console.log(colleges)
  const fetchRoles = async (userType) => {
    setRoleLoading(true);
    setRoleError(null);
    setFilteredRoles([]); // Clear roles before fetching new ones
  
    if (!userType) {
      setRoleLoading(false);
      return;
    }
  
    try {
      const response = await axiosInstance.get(`/api/users/role-list/${userType}/`);
      if (Array.isArray(response.data)) {
        setFilteredRoles(response.data); // Ensure data is an array before setting it
      } else {
        setRoleError("Invalid response format from server.");
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
      setRoleError("Failed to load roles. Please try again later.");
    }
  
    setRoleLoading(false);
  };
  

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: "" });
  
    if (name === "user_type") {
      setFilteredRoles([]);
      setFormData((prev) => ({ ...prev, role: "" })); // Reset role selection
      fetchRoles(value); // Fetch roles for the selected user_type
    }
  };
  

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.first_name) newErrors.first_name = "This field is required.";
    if (!formData.last_name) newErrors.last_name = "This field is required.";
    if (!formData.email) newErrors.email = "This field is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Please enter a valid email address.";
  
    if (!formData.password) newErrors.password = "This field is required.";
    if (formData.password !== formData.confirm_password)
      newErrors.confirm_password = "Passwords do not match.";
  
    if (!formData.user_type) newErrors.user_type = "Please select a user type.";
    
    if (formData.user_type === "COLLEGE") {
      if (!formData.college) newErrors.college = "Please select a college.";
      if (!formData.role) newErrors.role = "Please select a role.";
    }
  
    return newErrors;
  };
  

   const notify = (msg, type = 'success') =>
      type === 'error' ? toast.error(msg) : toast.success(msg);
  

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
    if (!payload.college) delete payload.college;

    try {
      await axiosInstance.post("/api/users/register/", payload);
      notify("User registered successfully!");
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        confirm_password: "",
        user_type: "",
        college: "",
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

        <CFormLabel>Email *</CFormLabel>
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

        {formData.user_type === "COLLEGE" && (
          <>
            <CFormLabel>College *</CFormLabel>
            <CFormSelect
              name="college"
              value={formData.college}
              onChange={handleInputChange}
              required
            >
              <option value="">Select College</option>
              {colleges.map((college) => (
                <option key={college.id} value={college.id}>
                  {college.college}
                </option>
              ))}
            </CFormSelect>
            {errors.college && <span className="text-danger">{errors.college}</span>}
          </>
        )}

        {roleLoading && <div>Loading roles...</div>}

        {filteredRoles.length > 0 && formData.user_type === "COLLEGE" && (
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
