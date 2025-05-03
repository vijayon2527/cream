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
} from "@coreui/react";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera } from "@fortawesome/free-solid-svg-icons";
import axiosInstance from "../../../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const notify = (message, type = "error") => toast[type](message);

const CollegeProfileUpdate = () => {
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

  const [isLoading, setIsLoading] = useState(false);
  const [collegeId, setCollegeId] = useState(null);
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [courseList, setCourseList] = useState([]);

  const BASE_URL = "http://127.0.0.1:8000";
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCollegeData = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/profile/");
        if (response.data) {
          setFormData(response.data);
          setCollegeId(response.data.id);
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

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleCourseChange = (event) => {
    const selectedOptions = Array.from(event.target.selectedOptions, (option) =>
      Number(option.value)
    );
    setFormData((prevState) => ({
      ...prevState,
      courses: selectedOptions,
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedLogo(file);
    }
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);

    if (!formData.college || !formData.affiliation || !formData.university) {
      notify("College name, affiliation, and university are required!", "error");
      setIsLoading(false);
      return;
    }

    try {
      const formDataToSend = new FormData();

      Object.keys(formData).forEach((key) => {
        if (key === "courses") {
          formData[key].forEach((course) =>
            formDataToSend.append("courses", course)
          );
        } else if (key !== "logo") {
          formDataToSend.append(key, formData[key]);
        }
      });

      if (selectedLogo) {
        formDataToSend.append("logo", selectedLogo);
      }

      const response = await axiosInstance.put(
        `/api/instutions/colleges/${collegeId}/`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (response.status === 200) {
        notify("College updated successfully!", "success");
        navigate("/dashboard/college-profile");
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

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="text-center d-flex justify-content-between">
          <h2>Update College Profile</h2>
          <CButton color="secondary" onClick={() => navigate("/dashboard/college-profile")}>
            ⬅ Back
          </CButton>
        </CCardHeader>
        <CCardBody>
          <div className="text-center mb-4">
            <h3>{formData.college || "College Name"}</h3>
            <div style={{ display: "inline-block", position: "relative" }}>
              <img
                src={selectedLogo ? URL.createObjectURL(selectedLogo) : `${BASE_URL}${formData.logo}`}
                className="rounded-circle"
                style={{
                  width: "150px",
                  height: "150px",
                  objectFit: "cover",
                  border: "2px solid #ddd",
                }}
                alt="College Logo"
              />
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
                <FontAwesomeIcon
                  icon={faCamera}
                  style={{ fontSize: "20px", color: "#555" }}
                />
              </div>
            </div>
          </div>

          <CForm onSubmit={handleFormSubmit} noValidate>
          <CRow>
            {Object.keys(formData).map((field) => {
              // Exclude brief, id, logo, and courses fields
              if (["id", "logo", "courses", "brief"].includes(field)) return null;

              return (
                <CCol md="6" key={field} className="mb-3">
                  <CFormLabel style={{ fontWeight: "bold" }}>
                    {field.charAt(0).toUpperCase() + field.slice(1)}
                  </CFormLabel>
                  <CFormInput
                    type="text"
                    name={field}
                    value={formData[field] || ""}
                    onChange={handleInputChange}
                  />
                </CCol>
              );
            })}
          </CRow>
            <CRow>
              <CCol md="6">
                <CFormLabel>Courses</CFormLabel>
                <CFormSelect
                  multiple
                  name="courses"
                  value={formData.courses}
                  onChange={handleCourseChange}
                >
                  {courseList.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
            </CRow>

            <CRow className="mb-3">
            <CCol md="12">
              <CFormLabel style={{ fontWeight: "bold" }}>Brief</CFormLabel>
              <ReactQuill
                value={formData.brief}
                onChange={(value) =>
                  setFormData((prevState) => ({ ...prevState, brief: value }))
                }
                theme="snow"
              />
            </CCol>
          </CRow>

            <CButton
              type="submit"
              color="info"
              className="w-100 mt-3"
              disabled={isLoading}
            >
              {isLoading ? <CSpinner size="sm" /> : "Update College"}
            </CButton>
          </CForm>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default CollegeProfileUpdate;
