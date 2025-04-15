import React, { useState } from "react";
import axiosInstance from "../../utils/axiosInstance"; 
import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
} from "@coreui/react";

const ChangePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    setError("");

    const { currentPassword, newPassword, confirmNewPassword } = formData;

    if (newPassword !== confirmNewPassword) {
      setError("New passwords do not match.");
      setIsSubmitting(false);
      return;
    }

    if (newPassword.length < 3) {
      setError("Password must be at least 3 characters long.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await axiosInstance.post("/api/users/change-password/", {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmNewPassword,
      });

      setMessage(response.data.detail || "Password updated successfully!");
    } catch (err) {
      console.error("Error details:", err);
      if (err.response) {
        console.log("Response error details: ", err.response);
        const errorData = err.response.data;
    
        console.log("Error data:", errorData);
    
        if (errorData.current_password) {
          setError(`Current password error: ${errorData.current_password}`);
        } else if (errorData.new_password) {
          setError(`New password error: ${errorData.new_password}`);
        } else if (errorData.confirm_password) {
          setError(`Confirm password error: ${errorData.confirm_password}`);
        } else if (errorData.detail) {
          setError(errorData.detail); 
        } else {
          setError("An unexpected error occurred. Please check your input.");
        }
      } else if (err.request) {
        console.log("Request error:", err.request);
        setError("No response from server. Please check your internet connection.");
      } else {
        console.log("Error message:", err.message);
        setError("A network error occurred. Please try again later.");
      }
    }
     finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CContainer className="d-flex align-items-center justify-content-center min-vh-100">
      <CRow className="justify-content-center">
        <CCol md={18}>
          <CCardGroup>
            <CCard className="p-5 shadow-lg" style={{ borderRadius: "10px" }}>
              <CCardBody>
                <h2 className="text-center mb-4">Change Password</h2>
                <CForm onSubmit={handleSubmit}>
                  <CInputGroup className="mb-3">
                    <CInputGroupText>🔒</CInputGroupText>
                    <CFormInput
                      type="password"
                      name="currentPassword"
                      placeholder="Current Password"
                      value={formData.currentPassword}
                      onChange={handleInputChange}
                      required
                    />
                  </CInputGroup>
                  <CInputGroup className="mb-3">
                    <CInputGroupText>🔐</CInputGroupText>
                    <CFormInput
                      type="password"
                      name="newPassword"
                      placeholder="New Password"
                      value={formData.newPassword}
                      onChange={handleInputChange}
                      required
                    />
                  </CInputGroup>
                  <CInputGroup className="mb-3">
                    <CInputGroupText>🔁</CInputGroupText>
                    <CFormInput
                      type="password"
                      name="confirmNewPassword"
                      placeholder="Confirm New Password"
                      value={formData.confirmNewPassword}
                      onChange={handleInputChange}
                      required
                    />
                  </CInputGroup>
                  <CButton color="primary" type="submit" block disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Change Password"}
                  </CButton>
                </CForm>
                {message && <p className="text-success text-center mt-3">{message}</p>}
                {error && <p className="text-danger text-center mt-3">{error}</p>}
              </CCardBody>
            </CCard>
          </CCardGroup>
        </CCol>
      </CRow>
    </CContainer>
  );
};

export default ChangePassword;