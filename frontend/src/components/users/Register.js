// import React, { useState, useEffect } from "react";
// import axiosInstance from "../../utils/axiosInstance";
// import { toast } from 'react-toastify';
// import {
//   CButton,
//   CContainer,
//   CForm,
//   CFormInput,
//   CFormSelect,
//   CFormLabel,
// } from "@coreui/react";

// const RegistrationForm = ({ onUserCreated, onClose }) => {
//   const [formData, setFormData] = useState({
//     first_name: "",
//     last_name: "",
//     email: "",
//     password: "",
//     confirm_password: "",
//     user_type: "",
//     college: "",
//     company: "",
//     role: "",
//   });

//   const [errors, setErrors] = useState({});
//   const [colleges, setColleges] = useState([]);
//   const [companies, setCompanies] = useState([]);
//   const [filteredRoles, setFilteredRoles] = useState([]);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     fetchColleges();
//     fetchCompanies();
//   }, []);

//   const fetchColleges = async () => {
//     try {
//       const response = await axiosInstance.get("/api/instutions/colleges/");
//       setColleges(response.data);
//     } catch (error) {
//       console.error("Failed to fetch colleges:", error);
//     }
//   };

//   const fetchCompanies = async () => {
//     try {
//       const response = await axiosInstance.get("/api/companies/");
//       setCompanies(response.data);
//     } catch (error) {
//       console.error("Failed to fetch companies:", error);
//     }
//   };

//   const fetchRoles = async (userType, selectedId) => {
//     if (!userType || !selectedId) return;

//     try {
//       const response = await axiosInstance.get(`/api/users/role-list/${userType}/`);
//       if (Array.isArray(response.data)) {
//         setFilteredRoles(response.data);
//       } else {
//         toast.error("Invalid role data received.");
//       }
//     } catch (error) {
//       console.error("Error fetching roles:", error);
//       toast.error("Failed to fetch roles.");
//     }
//   };

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//     setErrors((prev) => ({ ...prev, [name]: "" }));

//     if (name === "user_type") {
//       setFilteredRoles([]);
//       setFormData((prev) => ({ ...prev, role: "", college: "", company: "" }));
//     }

//     if (name === "college" && formData.user_type === "COLLEGE") {
//       fetchRoles("COLLEGE", value);
//     }

//     if (name === "company" && formData.user_type === "COMPANY") {
//       fetchRoles("COMPANY", value);
//     }
//   };

//   const validateForm = () => {
//     const newErrors = {};
//     if (!formData.first_name) newErrors.first_name = "First name is required.";
//     if (!formData.last_name) newErrors.last_name = "Last name is required.";
//     if (!formData.email) newErrors.email = "Email is required.";
//     else if (!/\S+@\S+\.\S+/.test(formData.email))
//       newErrors.email = "Invalid email address.";
//     if (!formData.password) newErrors.password = "Password is required.";
//     if (formData.password !== formData.confirm_password)
//       newErrors.confirm_password = "Passwords do not match.";
//     if (!formData.user_type) newErrors.user_type = "User type is required.";

//     if (formData.user_type === "COLLEGE" && (!formData.college || !formData.role)) {
//       if (!formData.college) newErrors.college = "College is required.";
//       if (!formData.role) newErrors.role = "Role is required.";
//     }

//     if (formData.user_type === "COMPANY" && (!formData.company || !formData.role)) {
//       if (!formData.company) newErrors.company = "Company is required.";
//       if (!formData.role) newErrors.role = "Role is required.";
//     }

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
//     if (!payload.college) delete payload.college;
//     if (!payload.company) delete payload.company;

//     try {
//       const response = await axiosInstance.post("/api/users/register/", payload);
//       toast.success("User registered successfully!");

//       if (onUserCreated) {
//         onUserCreated(response.data); // dynamically update list
//       }

//       if (onClose) {
//         onClose(); // close the modal
//       }

//       // Reset the form
//       setFormData({
//         first_name: "",
//         last_name: "",
//         email: "",
//         password: "",
//         confirm_password: "",
//         user_type: "",
//         college: "",
//         company: "",
//         role: "",
//       });
//     } catch (error) {
//       console.error("Registration failed:", error);
//       setErrors(error.response?.data || { general: "Registration failed." });
//     }

//     setLoading(false);
//   };

//   return (
//     <CContainer>
//       <CForm onSubmit={handleSubmit} noValidate>
//         <CFormLabel>First Name *</CFormLabel>
//         <CFormInput
//           name="first_name"
//           value={formData.first_name}
//           onChange={handleInputChange}
//           required
//         />

//         <CFormLabel>Last Name *</CFormLabel>
//         <CFormInput
//           name="last_name"
//           value={formData.last_name}
//           onChange={handleInputChange}
//           required
//         />

//         <CFormLabel>Email *</CFormLabel>
//         <CFormInput
//           type="email"
//           name="email"
//           value={formData.email}
//           onChange={handleInputChange}
//           required
//         />

//         <CFormLabel>Password *</CFormLabel>
//         <CFormInput
//           type="password"
//           name="password"
//           value={formData.password}
//           onChange={handleInputChange}
//           required
//         />

//         <CFormLabel>Confirm Password *</CFormLabel>
//         <CFormInput
//           type="password"
//           name="confirm_password"
//           value={formData.confirm_password}
//           onChange={handleInputChange}
//           required
//         />

//         <CFormLabel>User Type *</CFormLabel>
//         <CFormSelect name="user_type" value={formData.user_type} onChange={handleInputChange} required>
//           <option value="">Select User Type</option>
//           <option value="COMPANY">Company</option>
//           <option value="COLLEGE">College</option>
//         </CFormSelect>

//         {formData.user_type === "COLLEGE" && (
//           <>
//             <CFormLabel>College *</CFormLabel>
//             <CFormSelect name="college" value={formData.college} onChange={handleInputChange} required>
//               <option value="">Select College</option>
//               {colleges.map((college) => (
//                 <option key={college.id} value={college.id}>{college.college}</option>
//               ))}
//             </CFormSelect>
//           </>
//         )}

//         {formData.user_type === "COMPANY" && (
//           <>
//             <CFormLabel>Company *</CFormLabel>
//             <CFormSelect name="company" value={formData.company} onChange={handleInputChange} required>
//               <option value="">Select Company</option>
//               {companies.map((company) => (
//                 <option key={company.id} value={company.id}>{company.company}</option>
//               ))}
//             </CFormSelect>
//           </>
//         )}

//         {filteredRoles.length > 0 && (
//           <>
//             <CFormLabel>Role *</CFormLabel>
//             <CFormSelect name="role" value={formData.role} onChange={handleInputChange} required>
//               <option value="">Select Role</option>
//               {filteredRoles.map((role) => (
//                 <option key={role} value={role}>{role}</option>
//               ))}
//             </CFormSelect>
//           </>
//         )}

//         <CButton type="submit" color="primary" className="w-100 mt-3" disabled={loading}>
//           {loading ? "Registering..." : "Register"}
//         </CButton>
//       </CForm>
//     </CContainer>
//   );
// };

// export default RegistrationForm;



import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";
import {
  CButton,
  CContainer,
  CForm,
  CFormInput,
  CFormSelect,
  CFormLabel,
} from "@coreui/react";

const RegistrationForm = ({ onUserCreated, onClose }) => {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm_password: "",
    user_type: "",
    college: "",
    company: "",
    role: "",
  });

  const [errors, setErrors] = useState({});
  const [colleges, setColleges] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchColleges();
    fetchCompanies();
  }, []);

  const fetchColleges = async () => {
    try {
      const res = await axiosInstance.get("/api/instutions/colleges/");
      setColleges(res.data);
    } catch (err) {
      toast.error("Failed to fetch colleges.");
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await axiosInstance.get("/api/companies/");
      setCompanies(res.data);
    } catch (err) {
      toast.error("Failed to fetch companies.");
    }
  };

  const fetchRoles = async (userType) => {
    try {
      const res = await axiosInstance.get(`/api/users/role-list/${userType}/`);
      setFilteredRoles(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error("Failed to fetch roles.");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "user_type" ? { role: "", college: "", company: "" } : {}),
    }));

    setErrors((prev) => ({ ...prev, [name]: "" }));

    if (name === "user_type") {
      setFilteredRoles([]);
    }

    if (name === "college" && formData.user_type === "COLLEGE") {
      fetchRoles("COLLEGE");
    }

    if (name === "company" && formData.user_type === "COMPANY") {
      fetchRoles("COMPANY");
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.first_name) newErrors.first_name = "First name is required.";
    if (!formData.last_name) newErrors.last_name = "Last name is required.";
    if (!formData.email) newErrors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email format.";
    if (!formData.password) newErrors.password = "Password is required.";
    if (formData.password !== formData.confirm_password)
      newErrors.confirm_password = "Passwords do not match.";
    if (!formData.user_type) newErrors.user_type = "User type is required.";

    if (formData.user_type === "COLLEGE") {
      if (!formData.college) newErrors.college = "College is required.";
      if (!formData.role) newErrors.role = "Role is required.";
    }

    if (formData.user_type === "COMPANY") {
      if (!formData.company) newErrors.company = "Company is required.";
      if (!formData.role) newErrors.role = "Role is required.";
    }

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
    if (!payload.college) delete payload.college;
    if (!payload.company) delete payload.company;

    try {
      const res = await axiosInstance.post("/api/users/register/", payload);
      toast.success("User registered successfully!");

      if (onUserCreated) onUserCreated(res.data);
      if (onClose) onClose();

      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        confirm_password: "",
        user_type: "",
        college: "",
        company: "",
        role: "",
      });
      setFilteredRoles([]);
    } catch (err) {
      console.error(err);
      const apiErrors = err.response?.data || { general: "Registration failed." };
      setErrors(apiErrors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <CContainer>
      <CForm onSubmit={handleSubmit}>
        <CFormLabel>First Name *</CFormLabel>
        <CFormInput name="first_name" value={formData.first_name} onChange={handleInputChange} />

        <CFormLabel>Last Name *</CFormLabel>
        <CFormInput name="last_name" value={formData.last_name} onChange={handleInputChange} />

        <CFormLabel>Email *</CFormLabel>
        <CFormInput type="email" name="email" value={formData.email} onChange={handleInputChange} />

        <CFormLabel>Password *</CFormLabel>
        <CFormInput type="password" name="password" value={formData.password} onChange={handleInputChange} />

        <CFormLabel>Confirm Password *</CFormLabel>
        <CFormInput type="password" name="confirm_password" value={formData.confirm_password} onChange={handleInputChange} />

        <CFormLabel>User Type *</CFormLabel>
        <CFormSelect name="user_type" value={formData.user_type} onChange={handleInputChange}>
          <option value="">Select User Type</option>
          <option value="COMPANY">Company</option>
          <option value="COLLEGE">College</option>
        </CFormSelect>

        {formData.user_type === "COLLEGE" && (
          <>
            <CFormLabel>College *</CFormLabel>
            <CFormSelect name="college" value={formData.college} onChange={handleInputChange}>
              <option value="">Select College</option>
              {colleges.map((college) => (
                <option key={college.id} value={college.id}>{college.college}</option>
              ))}
            </CFormSelect>
          </>
        )}

        {formData.user_type === "COMPANY" && (
          <>
            <CFormLabel>Company *</CFormLabel>
            <CFormSelect name="company" value={formData.company} onChange={handleInputChange}>
              <option value="">Select Company</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>{company.company}</option>
              ))}
            </CFormSelect>
          </>
        )}

        {filteredRoles.length > 0 && (
          <>
            <CFormLabel>Role *</CFormLabel>
            <CFormSelect name="role" value={formData.role} onChange={handleInputChange}>
              <option value="">Select Role</option>
              {filteredRoles.map((role, index) => (
                <option key={index} value={role}>{role}</option>
              ))}
            </CFormSelect>
          </>
        )}

        <CButton type="submit" color="primary" className="mt-3 w-100" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default RegistrationForm;
