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
  CFormFeedback
} from "@coreui/react";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosInstance"; // Make sure this points to your API instance

const notify = (message, type = "error") => toast[type](message);

const UpdateAssessment = ({ assessmentId, onAssessmentUpdated, onClose }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    is_active: true,
    is_timed: false,
    duration: ""
  });

  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoryRes = await axiosInstance.get("/api/assessments/categories/");
        setCategories(categoryRes.data);
      } catch (err) {
        console.error("Error fetching categories:", err);
        notify("Error fetching categories", "error");
      }
    };
    fetchCategories();
  }, []);

  // Fetch assessment details for editing
  useEffect(() => {
    if (assessmentId) {
      const fetchAssessmentData = async () => {
        try {
          const response = await axiosInstance.get(`/api/assessments/assessments/${assessmentId}`);
          const data = response.data;
          // Set the form data with the response data
          setFormData({
            title: data.title,
            description: data.description,
            category: data.category ? data.category.id : "", // Assuming category is an object and needs the `id`
            is_active: data.is_active,
            is_timed: data.is_timed,
            duration: data.duration || ""
          });
        } catch (err) {
          console.error("Error fetching assessment data:", err);
          notify("Error fetching assessment data", "error");
        }
      };
      fetchAssessmentData();
    }
  }, [assessmentId]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleCheckboxChange = (event) => {
    const { name, checked } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: checked
    }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setFormErrors({});

    try {
      const response = await axiosInstance.put(
        `/api/assessments/assessments/${assessmentId}/`,
        formData
      );

      notify("Assessment updated successfully!", "success");

      if (onAssessmentUpdated) {
        onAssessmentUpdated(response.data);
      }
      if (onClose) {
        onClose();
      }
    } catch (err) {
      console.error("Request failed:", err.response?.data);
      if (err.response && err.response.data) {
        setFormErrors(err.response.data);
      }
      notify("Failed to update assessment", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="text-center">
          <h2>Update Assessment</h2>
        </CCardHeader>
        <CCardBody>
          <CForm onSubmit={handleFormSubmit} noValidate>
            <CRow>
              <CCol md="6" className="mb-3">
                <CFormLabel>Title</CFormLabel>
                <CFormInput
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  invalid={!!formErrors.title}
                />
                <CFormFeedback invalid>{formErrors.title}</CFormFeedback>
              </CCol>
              <CCol md="6" className="mb-3">
                <CFormLabel>Description</CFormLabel>
                <CFormInput
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  invalid={!!formErrors.description}
                />
                <CFormFeedback invalid>{formErrors.description}</CFormFeedback>
              </CCol>
            </CRow>

            <CRow>
              <CCol md="6" className="mb-3">
                <CFormLabel>Category</CFormLabel>
                <CFormSelect
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
            </CRow>

            <CRow>
              <CCol md="6" className="mb-3">
                <CFormLabel>Is Timed</CFormLabel>
                <input
                  type="checkbox"
                  name="is_timed"
                  checked={formData.is_timed}
                  onChange={handleCheckboxChange}
                  className="ms-2"
                />
              </CCol>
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
                  <CFormFeedback invalid>{formErrors.duration}</CFormFeedback>
                </CCol>
              )}
            </CRow>

            <CButton type="submit" color="primary" className="w-100 mt-3" disabled={isLoading}>
              {isLoading ? <CSpinner size="sm" /> : "Update Assessment"}
            </CButton>
          </CForm>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default UpdateAssessment;
