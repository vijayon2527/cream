import React, { useState, useEffect } from 'react';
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
  CListGroupItem,
  CFormFeedback
} from '@coreui/react';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPencilAlt, faCamera } from '@fortawesome/free-solid-svg-icons';
import axiosInstance from '../../../utils/axiosInstance';

const notify = (message, type = "error") => toast[type](message);

const CollegeProfile = () => {
  const [formData, setFormData] = useState({
    college: '',
    affiliation: '',
    university: '',
    startedin: '',
    logo: '',
    brief: '',
    head: '',
    address: '',
    phone: '',
    courses: [],
  });

  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [collegeId, setCollegeId] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [courseList, setCourseList] = useState([]);
  const [isEditingCourses, setIsEditingCourses] = useState(false);

  const BASE_URL = "http://127.0.0.1:8000";

  useEffect(() => {
    const fetchCollegeData = async () => {
      try {
        const response = await axiosInstance.get('/api/instutions/profile/');
        if (response.data) {
          setFormData(response.data);
          setCollegeId(response.data.id);
          if (response.data.logo) {
            setLogoPreview(BASE_URL + response.data.logo);
          }
        }
      } catch (err) {
        notify('Error fetching college data.');
      }
    };

    const fetchCourses = async () => {
      try {
        const response = await axiosInstance.get('/api/courses/courses/');
        if (response.data) {
          setCourseList(response.data);
        }
      } catch (err) {
        notify('Error fetching courses.');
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
      setLogoPreview(URL.createObjectURL(file)); // Correctly update logo preview
    }
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setFormErrors({});

    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key === 'courses') {
          formData[key].forEach((course) => formDataToSend.append('courses', course));
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });

      if (selectedLogo) {
        formDataToSend.append('logo', selectedLogo);
      }

      const response = await axiosInstance.put(
        `/api/instutions/colleges/${collegeId}/`,
        formDataToSend,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      notify('College updated successfully!', 'success');
      setLogoPreview(BASE_URL + response.data.logo); // Update logo after submission
      setFormData((prevState) => ({
        ...prevState,
        logo: response.data.logo,
      }));
      setIsEditingCourses(false);
    } catch (err) {
      if (err.response && err.response.data) {
        setFormErrors(err.response.data);
      }
      notify('Failed to update college');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <CSpinner color="primary" />;
  if (!collegeId) return <p className="text-danger">No college associated.</p>;

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="text-center">
          <h2>College Profile</h2>
        </CCardHeader>
        <CCardBody>
          <div className="text-center mb-4">
            <h3>{formData.college || 'College Name'}</h3>
            <div style={{ display: 'inline-block', position: 'relative' }}>
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="College Logo"
                  className="rounded-circle"
                  style={{ width: '150px', height: '150px', objectFit: 'cover', border: '2px solid #ddd' }}
                />
              ) : (
                <div
                  className="rounded-circle d-flex justify-content-center align-items-center"
                  style={{
                    width: '150px',
                    height: '150px',
                    backgroundColor: '#f0f0f0',
                    border: '2px dashed #ddd',
                    fontSize: '24px',
                    color: '#aaa',
                    cursor: 'pointer',
                  }}
                  onClick={() => document.getElementById('logoUpload').click()}
                >
                  <FontAwesomeIcon icon={faCamera} style={{ fontSize: '30px', color: '#555' }} />
                </div>
              )}
              <input
                type="file"
                id="logoUpload"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>
          {/* Visible Logo Upload Field */}
          <CRow className="mb-3">
            <CCol md="4" className="mx-auto text-center">
              <CFormLabel htmlFor="logoUpload"><strong>Upload Logo</strong></CFormLabel>
              <CFormInput
                type="file"
                id="logoUpload"
                accept="image/*"
                onChange={handleFileChange}
              />
            </CCol>
          </CRow>

          <CForm onSubmit={handleFormSubmit} noValidate>
            <CRow>
              {Object.keys(formData).map((field) =>
                field !== 'courses' && field !== 'logo' && (
                  <CCol md="6" key={field} className="mb-3">
                    <CFormLabel style={{ fontWeight: 'bold' }}>
                      {field.charAt(0).toUpperCase() + field.slice(1)}
                    </CFormLabel>
                    <CFormInput
                      type={field === 'phone' ? 'tel' : field.includes('email') ? 'email' : 'text'}
                      placeholder={`Enter ${field}`}
                      name={field}
                      value={formData[field] || ''}
                      onChange={handleInputChange}
                      invalid={!!formErrors[field]}
                    />
                    <CFormFeedback invalid>{formErrors[field]}</CFormFeedback>
                  </CCol>
                )
              )}
            </CRow>

            <CRow>
              <CCol md="6" className="mb-3">
                <CFormLabel>
                  Courses
                  <CButton
                    color="link"
                    className="p-0 ms-2"
                    onClick={() => setIsEditingCourses(true)}
                  >
                    <FontAwesomeIcon icon={faPencilAlt} />
                  </CButton>
                </CFormLabel>

                {/* Display Courses */}
                {!isEditingCourses ? (
                  <CListGroup style={{ maxHeight: '80px', overflowY: 'scroll' }}>
                    {formData.courses.length > 0 ? (
                      formData.courses.map((courseId) => {
                        const course = courseList.find((c) => c.id === parseInt(courseId));
                        return (
                          <CListGroupItem key={courseId}>
                            {course ? course.name : 'Unknown Course'}
                          </CListGroupItem>
                        );
                      })
                    ) : (
                      <p>No courses selected</p>
                    )}
                  </CListGroup>
                ) : (
                  <CFormSelect
                    multiple
                    name="courses"
                    value={formData.courses}
                    onChange={handleCourseChange}
                    style={{ maxHeight: '200px', overflowY: 'scroll' }}
                  >
                    {courseList.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name}
                      </option>
                    ))}
                  </CFormSelect>
                )}
              </CCol>
            </CRow>

            <CButton type="submit" color="info" className="w-100 mt-3" disabled={isLoading}>
              {isLoading ? <CSpinner size="sm" /> : 'Update College'}
            </CButton>
          </CForm>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default CollegeProfile;
