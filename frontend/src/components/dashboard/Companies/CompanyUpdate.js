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
} from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../../utils/axiosInstance';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const notify = (message) => toast(message);

const CompanyUpdate = ({ onCompanyUpdated, companyId, onClose }) => {
  const [formData, setFormData] = useState({
    companyName: '',
    companyType: '',
    registrationNumber: '',
    headquarters: '',
    establishedIn: '',
    logo: null,
    logoUrl: '',
    description: '',
    address: '',
    phone: '',
    email: '',
  });

  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Fetch company data when the component mounts
  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        const response = await axiosInstance.get(`/api/companies/${companyId}/`);
        const { logo, id, date, ...filteredData } = response.data;
        setFormData({
          ...filteredData,
          logoUrl: logo,
          logo: null,
        });
      } catch (err) {
        notify('Error fetching company data.');
      }
    };

    if (companyId) {
      fetchCompanyData();
    }
  }, [companyId]);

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
      logoUrl: file ? URL.createObjectURL(file) : prevState.logoUrl,
    }));
  };

  const handleDescriptionChange = (value) => {
    setFormData((prevState) => ({
      ...prevState,
      description: value,
    }));
  };

  const handleQuillChange = (value) => {
    setFormData((prevState) => ({
      ...prevState,
      description: value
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
        if (key === 'logo' && formData[key] instanceof File) {
          formDataToSend.append('logo', formData[key]);
        } else if (key !== 'logoUrl' && key !== 'logo') {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await axiosInstance.put(`/api/companies/${companyId}/`, formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      notify('Company updated successfully!');
      if (onCompanyUpdated) onCompanyUpdated(response.data);
      if (onClose) onClose();
    } catch (err) {
      notify('Failed to update company');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CContainer>
      <CForm onSubmit={handleFormSubmit} noValidate>
        <CRow>
          {Object.keys(formData).map((field) => (
            field !== 'logoUrl' && field !== 'description' && (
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

    
          <CCol md="12" className="mb-3">
            <CFormLabel>Description</CFormLabel>
            <ReactQuill
              theme="snow"
              value={formData.description}
              onChange={handleDescriptionChange}
            />
            {formErrors.description && (
              <div className="invalid-feedback d-block">{formErrors.description}</div>
            )}
          </CCol>
        </CRow>

        {/* Description field using ReactQuill */}
        <CRow>
          <CCol md={12} className="mb-3">
            <CFormLabel>Description</CFormLabel>
            <ReactQuill
              value={formData.description}
              onChange={handleQuillChange}
              placeholder="Enter company description"
            />
            {formErrors.description && <CFormFeedback invalid>{formErrors.description}</CFormFeedback>}
          </CCol>
        </CRow>

        <CButton type="submit" color="info" className="w-100" disabled={isLoading}>
          {isLoading ? <CSpinner size="sm" /> : 'Update Company'}
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default CompanyUpdate;
