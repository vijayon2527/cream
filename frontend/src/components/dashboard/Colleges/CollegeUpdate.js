import React, { useState, useEffect } from 'react';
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
  CFormSelect
} from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../../utils/axiosInstance';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import Select from 'react-select';


const notify = (message) => toast(message);

const CollegeUpdate = ({ onCollegeUpdated, collegeId, onClose }) => {
  const [formData, setFormData] = useState({
    college: '',
    collegetype: '',
    affiliation: '',
    university: '',
    startedin: '',
    logo: null,
    logoUrl: '',
    brief: '',
    head: '',
    address: '',
    city: '',
    district: '',
    state: '',
    phone: '',
    spocemail: '',
    courses: []
  });

  const [selectedCourses, setSelectedCourses] = useState([]);
  const [courseList, setCourseList] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchCollegeData = async () => {
      try {
        const response = await axiosInstance.get(`/api/instutions/colleges/${collegeId}/`);
        const { logo, id, date, ...filteredData } = response.data;
        setFormData({
          ...filteredData,
          logoUrl: logo,
          logo: null
        });
        setSelectedCourses(filteredData.courses || []);
      } catch (err) {
        notify('Error fetching college data.');
      }
    };

    const fetchCourses = async () => {
      try {
        const response = await axiosInstance.get('/api/courses/courses/');
        setCourseList(response.data);
      } catch (err) {
        notify('Error fetching courses.');
      }
    };

    if (collegeId) {
      fetchCollegeData();
      fetchCourses();
    }
  }, [collegeId]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    setFormData((prevState) => ({
      ...prevState,
      logo: file,
      logoUrl: file ? URL.createObjectURL(file) : prevState.logoUrl
    }));
  };

  const handleCourseChange = (selectedOptions) => {
    const selectedIds = selectedOptions.map(option => option.value);
    setSelectedCourses(selectedIds);
    setFormData((prevState) => ({
      ...prevState,
      courses: selectedIds,
    }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    let isValid = true;
    const errors = {};

    Object.keys(formData).forEach((field) => {
      if (!formData[field] && field !== 'logo' && field !== 'logoUrl') {
        errors[field] = `Please provide a valid ${field}.`;
        isValid = false;
      }
    });

    setFormErrors(errors);
    if (!isValid) return;

    setIsLoading(true);

    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key === 'courses') {
          formData[key].forEach((course) => formDataToSend.append('courses', course));
        } else if (key === 'logo' && formData[key] instanceof File) {
          formDataToSend.append('logo', formData[key]);
        } else if (key !== 'logoUrl' && key !== 'logo') {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await axiosInstance.put(`/api/instutions/colleges/${collegeId}/`, formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      notify('College updated successfully!');
      if (onCollegeUpdated) onCollegeUpdated(response.data);
      if (onClose) onClose();
    } catch (err) {
      notify('Failed to update college');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CContainer>
      <CForm onSubmit={handleFormSubmit} noValidate>
        <CRow>
          {Object.keys(formData).map((field) => (
            field !== 'courses' &&
            field !== 'logoUrl' &&
            field !== 'brief' &&
            field !== 'address' && ( // removed address as rich text
              <CCol md="6" key={field} className="mb-3">
                <CFormLabel>{field.charAt(0).toUpperCase() + field.slice(1)}</CFormLabel>
                {field === 'logo' ? (
                  <>
                    {formData.logoUrl && (
                      <div className="mb-2">
                        <img src={formData.logoUrl} alt="Current Logo" width="100" />
                      </div>
                    )}
                    <CFormInput type="file" name={field} onChange={handleFileChange} />
                  </>
                ) : (
                  <CFormInput
                    type={field === 'phone' ? 'tel' : field.includes('email') ? 'email' : 'text'}
                    placeholder={`Enter ${field}`}
                    name={field}
                    value={formData[field] || ''}
                    onChange={handleInputChange}
                    invalid={!!formErrors[field]}
                    required
                  />
                )}
                <CFormFeedback invalid>{formErrors[field]}</CFormFeedback>
              </CCol>
            )
          ))}

          {/* Address field as plain text input */}
          <CCol md="6" className="mb-3">
            <CFormLabel>Address</CFormLabel>
            <CFormInput
              type="text"
              placeholder="Enter address"
              name="address"
              value={formData.address || ''}
              onChange={handleInputChange}
              invalid={!!formErrors.address}
              required
            />
            <CFormFeedback invalid>{formErrors.address}</CFormFeedback>
          </CCol>

          {/* Course Selection using react-select */}
          <CCol md={12}>
            <CFormLabel>Courses</CFormLabel>
            <div className="mb-3">
              <Select
                id="courses"
                isMulti
                options={courseList.map((course) => ({
                  value: course.id,
                  label: course.name,
                }))}
                onChange={handleCourseChange}
                placeholder="Select Courses"
                value={selectedCourses.map((id) => ({
                  value: id,
                  label: courseList.find((c) => c.id === id)?.name || 'Unknown',
                }))}
              />
            </div>
          </CCol>

          {/* Brief at the bottom */}
          <CCol md="12" className="mb-3">
            <CFormLabel>Brief</CFormLabel>
            <ReactQuill
              theme="snow"
              value={formData.brief || ''}
              onChange={(value) =>
                setFormData((prevState) => ({
                  ...prevState,
                  brief: value,
                }))
              }
            />
            {formErrors.brief && (
              <div className="invalid-feedback d-block">{formErrors.brief}</div>
            )}
          </CCol>
        </CRow>

        <CButton type="submit" color="info" className="w-100" disabled={isLoading}>
          {isLoading ? <CSpinner size="sm" /> : 'Update College'}
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default CollegeUpdate;
