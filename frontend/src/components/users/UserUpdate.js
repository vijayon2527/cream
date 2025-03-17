import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";
import {
  CContainer,
  CButton,
  CForm,
  CFormInput,
  CFormSelect,
  CSpinner,
  CAlert,
  CCol,
  CFormLabel,
} from "@coreui/react";

const UserUpdate = ({ userId, onUserUpdated, onClose }) => {
  const [userData, setUserData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    role: "",
    is_active: true,
    user_type: "",
  });
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState(null);
  const [validated, setValidated] = useState(false);

  // Fetch User Data
  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        const { data: fetchedUser } = await axiosInstance.get(`/api/users/detail/${userId}/`);

        setUserData({
          first_name: fetchedUser.first_name || "",
          last_name: fetchedUser.last_name || "",
          email: fetchedUser.email || "",
          role: fetchedUser.role || "", // Ensure role is set correctly
          is_active: fetchedUser.is_active, // Boolean value
          user_type: fetchedUser.user_type || "",
        });

        // Fetch roles based on user type
        if (fetchedUser.user_type) {
          fetchRoles(fetchedUser.user_type);
        }
      } catch (err) {
        setError("Error fetching user data.");
        toast.error("Error fetching user data.");
      }
      setLoading(false);
    };

    fetchUserData();
  }, [userId]);

  // Fetch Roles based on user type
  const fetchRoles = async (userType) => {
    if (!userType) return;

    try {
      const { data } = await axiosInstance.get(`/api/users/role-list/${userType}/`);
      setRoles(data); // Expecting [{ id: 1, name: 'Admin' }, ...]
    } catch (err) {
      setError("Error fetching roles.");
      toast.error("Error fetching roles.");
    }
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setUserData((prevState) => ({
      ...prevState,
      [name]: name === "is_active" ? value === "true" : value,
    }));

    if (name === "user_type") {
      fetchRoles(value);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidated(true);

    const payload = {
      first_name: userData.first_name,
      last_name: userData.last_name,
      email: userData.email,
      role: userData.role ? parseInt(userData.role, 10) : null, // Ensure role is an integer
      is_active: userData.is_active,
      user_type: userData.user_type,
    };

    console.log("Sending payload:", payload); // Debugging

    setLoading(true);
    try {
      const response = await axiosInstance.put(`/api/users/update/${userId}/`, payload);
      console.log("Response:", response.data);

      onUserUpdated(response.data);
      onClose();
      toast.success("User updated successfully!");
    } catch (err) {
      console.error("Error updating user:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Error updating user details.");
      toast.error("Error updating user details.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}>
        <CSpinner color="primary" />
      </div>
    );
  }

  return (
    <CContainer fluid>
      {error && <CAlert color="danger">{error}</CAlert>}
      <CForm className="row g-3 needs-validation" noValidate validated={validated} onSubmit={handleSubmit}>
        <CCol md={12}>
          <CFormLabel>First Name *</CFormLabel>
          <CFormInput type="text" name="first_name" value={userData.first_name} onChange={handleInputChange} required />
        </CCol>
        <CCol md={12}>
          <CFormLabel>Last Name *</CFormLabel>
          <CFormInput type="text" name="last_name" value={userData.last_name} onChange={handleInputChange} required />
        </CCol>
        <CCol md={12}>
          <CFormLabel>Email (User Name) *</CFormLabel>
          <CFormInput type="email" name="email" value={userData.email} onChange={handleInputChange} required />
        </CCol>
        <CCol md={12}>
          <CFormLabel>User Type *</CFormLabel>
          <CFormSelect name="user_type" value={userData.user_type} onChange={handleInputChange} required>
            <option value="">Select User Type</option>
            <option value="COMPANY">Company</option>
            <option value="COLLEGE">College</option>
            <option value="PLATFORM">Platform</option>
          </CFormSelect>
        </CCol>
        <CCol md={12}>
          <CFormLabel>Role *</CFormLabel>
          <CFormSelect name="role" value={userData.role} onChange={handleInputChange} required>
            <option value="">Select Role</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </CFormSelect>
        </CCol>
        {/* <CCol md={12}>
          <CFormLabel>Status</CFormLabel>
          <CFormSelect name="is_active" value={userData.is_active} onChange={handleInputChange}>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </CFormSelect>
        </CCol> */}

        <CButton color="primary" type="submit" className="mt-3">
          Update Changes
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default UserUpdate;