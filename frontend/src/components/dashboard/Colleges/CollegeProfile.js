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
  CFormSelect,
  CCard,
  CCardBody,
  CCardHeader,
  CListGroup,
  CListGroupItem
} from "@coreui/react";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencilAlt, faCamera, faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import axiosInstance from "../../../utils/axiosInstance";

const notify = (message, type = "error") => toast[type](message);

const CollegeProfile = () => {
  const [formData, setFormData] = useState({
    college: "",
    affiliation: "",
    university: "",
    startedin: "",
    logo: "",
    brief: "",
    head: "",
    address: "",
    phone: "",
    courses: [],
  });

  const [originalData, setOriginalData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [collegeId, setCollegeId] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [courseList, setCourseList] = useState([]);

  const BASE_URL = "http://127.0.0.1:8000";

  useEffect(() => {
    const fetchCollegeData = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/profile/");
        if (response.data) {
          setFormData(response.data);
          setOriginalData(response.data);
          setCollegeId(response.data.id);
          if (response.data.logo) {
            // setLogoPreview(BASE_URL + response.data.logo);
          }
        }
      } catch (err) {
        notify("Error fetching college data.");
      }
    };

    const fetchCourses = async () => {
      try {
        const response = await axiosInstance.get("/api/courses/courses/");
        if (response.data) {
          setCourseList(response.data);
        }
      } catch (err) {
        notify("Error fetching courses.");
      }
    };

    fetchCollegeData();
    fetchCourses();
  }, []);
  console.log("dsffdsfsdfsdf", formData);
  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleCourseChange = (event) => {
    const selectedOptions = Array.from(event.target.selectedOptions, (option) => Number(option.value));
    setFormData((prevState) => ({
      ...prevState,
      courses: selectedOptions,
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedLogo(file);
      // setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
  
    // Log formData to check its contents
    console.log("Form data being submitted:", formData);
    
    // Basic validation: check if required fields are not empty
    if (!formData.college || !formData.affiliation || !formData.university) {
      notify("College name, affiliation, and university are required!", "error");
      setIsLoading(false);
      return;
    }
  
    try {
      const formDataToSend = new FormData();
  
      // Append normal fields to FormData
      Object.keys(formData).forEach((key) => {
        if (key === "courses") {
          // Append courses as individual form-data values
          formData[key].forEach((course) => formDataToSend.append("courses", course));
        } else if (key !== "logo") {
          formDataToSend.append(key, formData[key]);
        }
      });
  
      // Handle logo if there's a new one selected
      if (selectedLogo) {
        formDataToSend.append("logo", selectedLogo);
      }
  
      // Send PUT request with FormData
      const response = await axiosInstance.put(
        `/api/instutions/colleges/${collegeId}/`,
        formDataToSend,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      console.log(formDataToSend);
      console.log("BASE_URL:", BASE_URL);
      console.log("formData.logo:", formData.logo);
      console.log("logoPreview:", logoPreview);

      // Handle successful response
      if (response.status === 200) {
        notify("College updated successfully!", "success");
        setIsEditing(false);
        setOriginalData({ ...formData });
      } else {
        notify("Failed to update college", "error");
      }
    } catch (err) {
      console.error("Error updating college:", err);
      notify("Failed to update college", "error");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleCancel = () => {
    setFormData(originalData);
    setLogoPreview(originalData.logo ? BASE_URL + originalData.logo : null);
    setIsEditing(false);
  };

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="text-center d-flex justify-content-between">
          <h2>College Profile</h2>
          {!isEditing ? (
            <CButton color="warning" onClick={() => setIsEditing(true)}>
              <FontAwesomeIcon icon={faPencilAlt} /> Edit
            </CButton>
          ) : (
            <CButton color="secondary" onClick={handleCancel}>
              <FontAwesomeIcon icon={faArrowLeft} /> Back
            </CButton>
          )}
        </CCardHeader>
        <CCardBody>
          <div className="text-center mb-4">
            <h3>{formData.college || "College Name"}</h3>
            <div style={{ display: "inline-block", position: "relative" }}>
              <img
                // src={logoPreview || "https://via.placeholder.com/150"}
                src={ `${BASE_URL}${formData.logo}`}
                className="rounded-circle"
                style={{
                  width: "150px",
                  height: "150px",
                  objectFit: "cover",
                  border: "2px solid #ddd",
                }}
              />
              {isEditing && (
                <>
                  <input
                    type="file"
                    id="logoUpload"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                  />
                  <div
                    className="rounded-circle d-flex justify-content-center align-items-center"
                    style={{
                      position: "absolute",
                      bottom: "0",
                      right: "0",
                      backgroundColor: "#fff",
                      padding: "10px",
                      borderRadius: "50%",
                      cursor: "pointer",
                    }}
                    onClick={() => document.getElementById("logoUpload").click()}
                  >
                    <FontAwesomeIcon icon={faCamera} style={{ fontSize: "20px", color: "#555" }} />
                  </div>
                </>
              )}
            </div>
          </div>

          <CForm onSubmit={handleFormSubmit} noValidate>
            <CRow>
              {Object.keys(formData).map(
                (field) =>
                  field !== "id" &&
                  field !== "logo" &&
                  field !== "courses" && (
                    <CCol md="6" key={field} className="mb-3">
                      <CFormLabel style={{ fontWeight: "bold" }}>
                        {field.charAt(0).toUpperCase() + field.slice(1)}
                      </CFormLabel>
                      <CFormInput
                        type="text"
                        name={field}
                        value={formData[field] || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </CCol>
                  )
              )}
            </CRow>

            <CRow>
              <CCol md="6">
                <CFormLabel>Courses</CFormLabel>
                {isEditing ? (
                  <CFormSelect multiple name="courses" value={formData.courses} onChange={handleCourseChange}>
                    {courseList.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name}
                      </option>
                    ))}
                  </CFormSelect>
                ) : (
                  <CListGroup>
                    {formData.courses.map((courseId) => {
                      const course = courseList.find((c) => c.id === courseId);
                      return <CListGroupItem key={courseId}>{course ? course.name : "Unknown Course"}</CListGroupItem>;
                    })}
                  </CListGroup>
                )}
              </CCol>
            </CRow>

            {isEditing && (
              <CButton type="submit" color="info" className="w-100 mt-3" disabled={isLoading}>
                {isLoading ? <CSpinner size="sm" /> : "Update College"}
              </CButton>
            )}
          </CForm>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default CollegeProfile;