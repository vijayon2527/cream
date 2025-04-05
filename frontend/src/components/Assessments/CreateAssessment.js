import React, { useState, useEffect } from "react";
import {
  CForm,
  CButton,
  CContainer,
  CSpinner,
  CFormLabel,
  CRow,
  CCol,
  CFormInput,
  CFormFeedback,
  CCard,
  CCardBody,
  CCardHeader,
} from "@coreui/react";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosInstance"; // Ensure this is correctly configured

const notify = (message, type = "error") => toast[type](message);

const CreateAssessment = ({ onAssessmentCreated }) => {
  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    is_active: true,
    is_timed: false,
    duration: "",
  });

  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Handle input changes
  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  // Handle checkbox changes
  const handleCheckboxChange = (event) => {
    const { name, checked } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: checked,
    }));
  };

  // Handle form submission
  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setFormErrors({});

    try {
      const response = await axiosInstance.post("/api/assessments/assessments/", formData);
      notify("Assessment created successfully!", "success");

      if (onAssessmentCreated) {
        onAssessmentCreated(response.data);
      }

      // Reset form
      setFormData({
        title: "",
        subject: "",
        is_active: true,
        is_timed: false,
        duration: "",
      });
    } catch (err) {
      console.error("Request failed:", err.response?.data || err.message);
      setFormErrors(err.response?.data || {});
      notify("Failed to create assessment", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="text-center">
          <h2>Create Assessment</h2>
        </CCardHeader>
        <CCardBody>
          <CForm onSubmit={handleFormSubmit} noValidate>
            <CRow>
              {/* Assessment Title */}
              <CCol md="6" className="mb-3">
                <CFormLabel>Assessment Name</CFormLabel>
                <CFormInput
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  invalid={!!formErrors.title}
                />
                {formErrors.title && <CFormFeedback invalid>{formErrors.title}</CFormFeedback>}
              </CCol>

              {/* Subject */}
              <CCol md="6" className="mb-3">
                <CFormLabel>Subject</CFormLabel>
                <CFormInput
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  invalid={!!formErrors.subject}
                />
                {formErrors.subject && <CFormFeedback invalid>{formErrors.subject}</CFormFeedback>}
              </CCol>
            </CRow>

            <CRow>
              {/* Is Timed Checkbox */}
              <CCol md="6" className="mb-3 d-flex align-items-center">
                <CFormLabel className="me-2">Is Timed</CFormLabel>
                <input
                  type="checkbox"
                  name="is_timed"
                  checked={formData.is_timed}
                  onChange={handleCheckboxChange}
                />
              </CCol>

              {/* Duration (only if is_timed is true) */}
              {formData.is_timed && (
                <CCol md="6" className="mb-3">
                  <CFormLabel>Duration (HH:MM:SS)</CFormLabel>
                  <CFormInput
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    placeholder="00:30:00"
                    invalid={!!formErrors.duration}
                  />
                  {formErrors.duration && <CFormFeedback invalid>{formErrors.duration}</CFormFeedback>}
                </CCol>
              )}
            </CRow>

            {/* Submit Button */}
            <CButton type="submit" color="primary" className="w-100 mt-3" disabled={isLoading}>
              {isLoading ? <CSpinner size="sm" /> : "Create Assessment"}
            </CButton>
          </CForm>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default CreateAssessment;
