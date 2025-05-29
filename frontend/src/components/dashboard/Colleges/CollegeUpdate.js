import React, { useState, useEffect } from 'react';
import {
  CForm,
  CFormInput,
  CButton,
  CFormFeedback,
  CFormTextarea,
  CContainer,
  CSpinner,
  CFormLabel,
  CRow,
  CCol,
  CFormSelect,
} from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../../utils/axiosInstance';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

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
    courses: [],
  });

  const [courseList, setCourseList] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

 useEffect(() => {
  if (!collegeId) return;

  const fetchCollegeData = async () => {
    try {
      console.log('Fetching college ID:', collegeId); // ✅ Debug log
      const response = await axiosInstance.get(`/api/institutions/colleges/${collegeId}/`);
      console.log('College data fetched:', response.data); // ✅ Debug log

      const { logo, id, date, ...filteredData } = response.data;

      setFormData({
        ...filteredData,
        logoUrl: logo || '',
        logo: null,
        courses: response.data.courses || [],
      });
    } catch (err) {
      console.error('College fetch error:', err); // ✅ Debug error
      notify('Error fetching college data.');
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await axiosInstance.get('/api/courses/courses/');
      setCourseList(response.data);
    } catch (err) {
      console.error('Course fetch error:', err); // ✅ Debug error
      notify('Error fetching courses.');
    }
  };

  fetchCollegeData();
  fetchCourses();
}, [collegeId]);

  // Input handlers
  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    setFormData((prev) => ({
      ...prev,
      logo: file,
      logoUrl: file ? URL.createObjectURL(file) : prev.logoUrl,
    }));
  };

  const handleCourseChange = (event) => {
    const selected = Array.from(event.target.selectedOptions, (opt) => opt.value);
    setFormData((prev) => ({
      ...prev,
      courses: selected,
    }));
  };

  // Field renderer
  const renderField = (field) => {
    const label = field.charAt(0).toUpperCase() + field.slice(1);

    if (['brief', 'address'].includes(field)) {
      return (
        <>
          <CFormLabel>{label}</CFormLabel>
          <ReactQuill
            theme="snow"
            value={formData[field] || ''}
            onChange={(value) =>
              setFormData((prev) => ({
                ...prev,
                [field]: value,
              }))
            }
          />
          {formErrors[field] && <div className="invalid-feedback d-block">{formErrors[field]}</div>}
        </>
      );
    }

    if (field === 'logo') {
      return (
        <>
          <CFormLabel>{label}</CFormLabel>
          {formData.logoUrl && (
            <div className="mb-2">
              <img src={formData.logoUrl} alt="Current Logo" width="100" />
            </div>
          )}
          <CFormInput type="file" name="logo" onChange={handleFileChange} />
        </>
      );
    }

    return (
      <>
        <CFormLabel>{label}</CFormLabel>
        <CFormInput
          type={field === 'phone' ? 'tel' : field.includes('email') ? 'email' : 'text'}
          name={field}
          placeholder={`Enter ${label}`}
          value={formData[field] || ''}
          onChange={handleInputChange}
          invalid={!!formErrors[field]}
          required
        />
        <CFormFeedback invalid>{formErrors[field]}</CFormFeedback>
      </>
    );
  };

  // Form submit handler
  const handleFormSubmit = async (event) => {
    event.preventDefault();

    const errors = {};
    let isValid = true;

    Object.keys(formData).forEach((field) => {
      if (
        !formData[field] &&
        field !== 'logo' &&
        field !== 'logoUrl' &&
        !(field === 'courses' && formData[field].length > 0)
      ) {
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
          formData.courses.forEach((course) => formDataToSend.append('courses', course));
        } else if (key === 'logo' && formData[key] instanceof File) {
          formDataToSend.append('logo', formData[key]);
        } else if (key !== 'logoUrl' && key !== 'logo') {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await axiosInstance.put(
        `/api/instutions/colleges/${collegeId}/`,
        formDataToSend,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );

      notify('College updated successfully!');
      if (onCollegeUpdated) onCollegeUpdated(response.data);
      if (onClose) onClose();
    } catch (err) {
      notify('Failed to update college.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CContainer>
      <CForm onSubmit={handleFormSubmit} noValidate>
       <CRow>
          {Object.keys(formData).map((field) => (
            field !== 'courses' && field !== 'logoUrl' && field !== 'brief' && (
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

          {/* Brief Field - Displayed Separately */}
          <CCol md="12" className="mb-3">
            <CFormLabel>Brief</CFormLabel>
            <ReactQuill
              theme="snow"
              value={formData.brief}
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
