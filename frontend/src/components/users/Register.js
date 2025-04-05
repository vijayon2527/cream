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
    company: "",
    role: "",
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [colleges, setColleges] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleLoading, setRoleLoading] = useState(false);
  const [collegeLoading, setCollegeLoading] = useState(false);
  const [companyLoading, setCompanyLoading] = useState(false);
  const [roleError, setRoleError] = useState(null);

  useEffect(() => {
    fetchColleges();
    fetchCompanies();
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

  const fetchCompanies = async () => {
    setCompanyLoading(true);
    try {
      const response = await axiosInstance.get("/api/companies/");
      setCompanies(response.data);
    } catch (error) {
      console.error("Failed to fetch companies:", error);
    }
    setCompanyLoading(false);
  };

  const fetchRoles = async (userType, selectedId) => {
    setRoleLoading(true);
    setRoleError(null);
    setFilteredRoles([]); // Clear roles before fetching new ones

    if (!userType || !selectedId) {
      setRoleLoading(false);
      return;
    }

    try {
      const response = await axiosInstance.get(`/api/users/role-list/${userType}/`);
      if (Array.isArray(response.data)) {
        setFilteredRoles(response.data);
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
      setFormData((prev) => ({ ...prev, role: "", college: "", company: "" }));
    }

    if (name === "college" && formData.user_type === "COLLEGE") {
      fetchRoles("COLLEGE", value);
    }

    if (name === "company" && formData.user_type === "COMPANY") {
      fetchRoles("COMPANY", value);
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

    if (formData.user_type === "COLLEGE" && (!formData.college || !formData.role)) {
      newErrors.college = "Please select a college.";
      newErrors.role = "Please select a role.";
    }

    if (formData.user_type === "COMPANY" && (!formData.company || !formData.role)) {
      newErrors.company = "Please select a company.";
      newErrors.role = "Please select a role.";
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
    if (!payload.company) delete payload.company;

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
        company: "",
        role: "",
      });
    } catch (error) {
      setErrors(error.response?.data || { general: "An unexpected error occurred. Please try again." });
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
          feedback="please provide a valid first_name"
          />

        <CFormLabel>Last Name *</CFormLabel>
        <CFormInput 
          type="text" 
          name="last_name" 
          value={formData.last_name} 
          onChange={handleInputChange} 
          required
          feedback="please provide a valid last_name" 
          />

        <CFormLabel>Email *</CFormLabel>
        <CFormInput 
          type="email" 
          name="email" 
          value={formData.email} 
          onChange={handleInputChange} 
          required
          feedback="please provide a valid email" 
          />
                 
        <CFormLabel>Password *</CFormLabel>
        <CFormInput
          type="password"
          name="password"
          value={formData.password}
          onChange={handleInputChange}
          required
          invalid={!!errors.password}
          feedbackInvalid="please provide a valid password."
        />

        <CFormLabel>Confirm Password *</CFormLabel>
        <CFormInput
          type="password"
          name="confirm_password"
          value={formData.confirm_password}
          onChange={handleInputChange}
          required
          invalid={!!errors.confirm_password}
          feedbackInvalid="please provide a confirm password."
        />


        <CFormLabel>User Type *</CFormLabel>
        <CFormSelect name="user_type" value={formData.user_type} onChange={handleInputChange} required>
          <option value="">Select User Type</option>
          <option value="COMPANY">Company</option>
          <option value="COLLEGE">College</option>
        </CFormSelect>

        {formData.user_type === "COLLEGE" && (
          <>
            <CFormLabel>College *</CFormLabel>
            <CFormSelect name="college" value={formData.college} onChange={handleInputChange} required>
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
            <CFormSelect name="company" value={formData.company} onChange={handleInputChange} required>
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
            <CFormSelect name="role" value={formData.role} onChange={handleInputChange} required>
              <option value="">Select Role</option>
              {filteredRoles.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </CFormSelect>
          </>
        )}

        <CButton type="submit" color="primary" className="w-100 mt-3" disabled={loading}>
          {loading ? "Submitting..." : "Register"}
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default RegistrationForm;
