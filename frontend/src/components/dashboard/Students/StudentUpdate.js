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
import Select from "react-select";
import axiosInstance from "../../../utils/axiosInstance";

const notify = (message) => toast(message);

const StudentUpdate = ({ onStudentUpdated, studentId, onClose }) => {
  const [formData, setFormData] = useState({
    regnumber: "",
    first_name: "",
    last_name: "",
    birthdate: "",
    gender: "",
    qualification: "",
    specialization: "",
    adhaar: "",
    mobile: "",
    email: "",
    college: "",
    course: "",
  });

  const [colleges, setColleges] = useState([]);
  const [courses, setCourses] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const response = await axiosInstance.get(`/api/students/students/${studentId}/`);
        setFormData(response.data);
      } catch (err) {
        notify("Error fetching student data.");
      }
    };

    const fetchColleges = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/colleges/");
        setColleges(response.data);
      } catch (err) {
        notify("Error fetching colleges.");
      }
    };

    const fetchCourses = async () => {
      try {
        const response = await axiosInstance.get("/api/courses/courses/");
        setCourses(response.data);
      } catch (err) {
        notify("Error fetching courses.");
      }
    };

    if (studentId) {
      fetchStudentData();
      fetchColleges();
      fetchCourses();
    }
  }, [studentId]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSelectChange = (selectedOption, actionMeta) => {
    setFormData((prevState) => ({
      ...prevState,
      [actionMeta.name]: selectedOption ? selectedOption.value : "",
    }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    let isValid = true;
    const errors = {};

    if (!formData.firstname.trim()) {
      errors.firstname = "First name is required.";
      isValid = false;
    }
    if (!formData.lastname.trim()) {
      errors.lastname = "Last name is required.";
      isValid = false;
    }
    if (!formData.email.trim()) {
      errors.email = "Email is required.";
      isValid = false;
    }
    if (!formData.mobile.trim()) {
      errors.mobile = "Mobile number is required.";
      isValid = false;
    }

    setFormErrors(errors);
    if (!isValid) return;

    setIsLoading(true);

    try {
      const response = await axiosInstance.put(`/api/students/students/${studentId}/`, formData);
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
          {[
            "regnumber",
            "first_name",
            "last_name",
            "date_of_birth",
            "gender",
            "qualification",
            "specialization",
            "aadhaar",
            "mobile",
            "email",
          ].map((field) => (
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

          {/* Gender Selection */}
          <CCol md="6" className="mb-3">
            <CFormLabel>Gender</CFormLabel>
            <CFormSelect name="gender" value={formData.gender} onChange={handleInputChange}>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </CFormSelect>
          </CCol>

          {/* College Selection */}
          <CCol md="6" className="mb-3">
            <CFormLabel>College</CFormLabel>
            <Select
              name="college"
              options={colleges.map((college) => ({
                value: college.id,
                label: college.college,
              }))}
              value={colleges.find((college) => college === formData.college)}
              onChange={handleSelectChange}
              placeholder="Select College"
            />
          </CCol>

          {/* Course Selection */}
          <CCol md="6" className="mb-3">
            <CFormLabel>Course</CFormLabel>
            <Select
              name="course"
              options={courses.map((course) => ({
                value: course.id,
                label: course.name,
              }))}
              value={courses.find((course) => course === formData.course)}
              onChange={handleSelectChange}
              placeholder="Select Course"
            />
          </CCol>
        </CRow>

        <CButton type="submit" color="info" className="w-100" disabled={isLoading}>
          {isLoading ? <CSpinner size="sm" /> : "Update Student"}
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default StudentUpdate;
