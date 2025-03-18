import React, { useState, useEffect } from "react";
import {
  CForm,
  CFormInput,
  CButton,
  CFormFeedback,
  CContainer,
  CSpinner,
  CFormLabel,
  CRow,
  CCol,
  CFormSelect,
} from "@coreui/react";
import { toast } from "react-toastify";
import axiosInstance from "../../../utils/axiosInstance";

const notify = (message) => toast(message);

const StudentUpdate = ({ onStudentUpdated, studentId, onClose }) => {
  const [formData, setFormData] = useState({
    regnumber: "",
    first_name: "",
    last_name : "",
    date_of_birth: "",
    gender: "",
    qualification: "",
    specialization: "",
    aadhar: "",
    mobile: "",
    email: "",
    courseid: "",
  });

  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const response = await axiosInstance.get(`/api/students/students/${studentId}/`);
        setFormData(response.data || {});
      } catch (err) {
        notify("Error fetching student data.");
      }
    };

    if (studentId) {
      fetchStudentData();
    }
  }, [studentId]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
  
    let isValid = true;
    const errors = {};
  
    if (!formData?.first_name?.trim()) {
      errors.first_name = "First name is required.";
      isValid = false;
    }
    if (!formData?.last_name?.trim()) {
      errors.last_name = "Last name is required.";
      isValid = false;
    }
    if (!formData?.email?.trim()) {
      errors.email = "Email is required.";
      isValid = false;
    }
    if (!formData?.mobile?.trim()) {
      errors.mobile = "Mobile number is required.";
      isValid = false;
    }
    if (!formData?.mobile?.trim()) {
      errors.mobile = "gender is required.";
      isValid = false;
    }
    if (!formData?.mobile?.trim()) {
      errors.mobile = "aadhar number is required.";
      isValid = false;
    }
    if (!formData?.mobile?.trim()) {
      errors.mobile = "courseid is required.";
      isValid = false;
    }
    if (!formData?.mobile?.trim()) {
      errors.mobile = "date of birth is required.";
      isValid = false;
    }
    if (!formData?.mobile?.trim()) {
      errors.mobile = "regnumber is required.";
      isValid = false;
    }
  
    setFormErrors(errors);
    if (!isValid) return;
  
    setIsLoading(true);
  
    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) => {
        formDataToSend.append(key, formData[key]);
      });
  
      const response = await axiosInstance.put(
        `/api/students/students/${studentId}/`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
  
      notify("Student updated successfully!");
      if (onStudentUpdated) onStudentUpdated(response.data);
      if (onClose) onClose();
    } catch (err) {
      notify("Failed to update student");
    } finally {
      setIsLoading(false);
    }
  };  

  return (
    <CContainer>
      <CForm onSubmit={handleFormSubmit} noValidate>
        <CRow>
          {["regnumber", "first_name", "last_name", "date_of_birth", "gender","aadhar", "mobile", "email", "courseid"].map((field) => (
            <CCol md="6" key={field} className="mb-3">
              <CFormLabel>{field.charAt(0).toUpperCase() + field.slice(1)}</CFormLabel>
              <CFormInput
                type={field === "birthdate" ? "date" : "text"}
                placeholder={`Enter ${field}`}
                name={field}
                value={formData[field] || ""}
                onChange={handleInputChange}
                invalid={!!formErrors[field]}
              />
              <CFormFeedback invalid>{formErrors[field]}</CFormFeedback>
            </CCol>
          ))}
        </CRow>

        <CButton type="submit" color="info" className="w-100" disabled={isLoading}>
          {isLoading ? <CSpinner size="sm" /> : "Update Student"}
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default StudentUpdate;
