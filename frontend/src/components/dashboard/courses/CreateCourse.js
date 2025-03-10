import React, { useState } from "react";
import {
  CCardBody,
  CForm,
  CFormInput,
  CButton,
  CAlert,
  CInputGroup,
  CInputGroupText,
  CFormTextarea,
} from "@coreui/react";
import { cilEducation, cilCode, cilDescription, cilCalendar } from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import axiosInstance from "../../../utils/axiosInstance";
import { toast } from 'react-toastify';

const notify = (message) => toast(message);

const CreateCourse = ({ onCourseCreated, onClose }) => {
  const [course, setCourse] = useState({
    name: "",
    code: "",
    highlights: "",
    date: "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [validated, setValidated] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!course.name.trim()) newErrors.name = "Course Name is required.";
    if (!course.code.trim()) newErrors.code = "Course Code is required.";
    if (!course.highlights.trim()) newErrors.highlights = "Course Highlights are required.";
    if (!course.date) newErrors.date = "Course Date is required.";
    return newErrors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCourse({ ...course, [name]: value });
    setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setValidated(true);
      return;
    }
    
    try {
      const response = await axiosInstance.post("api/courses/courses/", course);
      notify("Material created successfully!");
      onCourseCreated(response.data);
      onClose();
      setMessage(response.data.message);
      setError("");
      setCourse({ name: "", code: "", highlights: "", date: "" });
      setErrors({});
      setValidated(false);
    } catch (err) {
      const errorData = err.response?.data;
      const errorMsg =
        typeof errorData === "object"
          ? Object.values(errorData).flat().join(", ")
          : "Failed to create course.";
      setError(errorMsg);
    }
  };

  return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      <CForm onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <CInputGroup>
            <CInputGroupText><CIcon icon={cilEducation} /></CInputGroupText>
            <CFormInput
              type="text"
              name="name"
              placeholder="Course Name"
              value={course.name}
              onChange={handleInputChange}
              className={errors.name ? "is-invalid" : ""}
            />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </CInputGroup>
        </div>

        <div className="mb-3">
          <CInputGroup>
            <CInputGroupText><CIcon icon={cilCode} /></CInputGroupText>
            <CFormInput
              type="text"
              name="code"
              placeholder="Course Code"
              value={course.code}
              onChange={handleInputChange}
              className={errors.code ? "is-invalid" : ""}
            />
            {errors.code && <div className="invalid-feedback">{errors.code}</div>}
          </CInputGroup>
        </div>

        <div className="mb-3">
          <CInputGroup>
            <CInputGroupText><CIcon icon={cilDescription} /></CInputGroupText>
            <CFormTextarea
              name="highlights"
              placeholder="Course Highlights"
              value={course.highlights}
              onChange={handleInputChange}
              className={errors.highlights ? "is-invalid" : ""}
            />
            {errors.highlights && <div className="invalid-feedback">{errors.highlights}</div>}
          </CInputGroup>
        </div>

        <div className="mb-3">
          <CInputGroup>
            <CInputGroupText><CIcon icon={cilCalendar} /></CInputGroupText>
            <CFormInput
              type="date"
              name="date"
              value={course.date}
              onChange={handleInputChange}
              className={errors.date ? "is-invalid" : ""}
            />
            {errors.date && <div className="invalid-feedback">{errors.date}</div>}
          </CInputGroup>
        </div>

        <CButton type="submit" color="info" className="w-100">Create Course</CButton>
      </CForm>
    </CCardBody>
  );
};

export default CreateCourse;
