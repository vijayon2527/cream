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
  CCard,
  CCardBody,
  CCardHeader,
} from '@coreui/react';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCamera, faPencilAlt, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import axiosInstance from '../../../utils/axiosInstance';

const notify = (message, type = 'error') => toast[type](message);

const CompanyProfile = () => {
  const [formData, setFormData] = useState({
    company: '',
    company_type: '',
    business: '',
    address: '',
    city: '',
    state: '',
    recruiter: '',
    mobile: '',
    recruiter_email: '',
  });

  const [originalData, setOriginalData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [mobileError, setMobileError] = useState('');

  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        const response = await axiosInstance.get('api/companies/companies/profile/');
        if (response.data) {
          const { logo, ...rest } = response.data;
          setFormData(rest);
          setOriginalData({ ...rest });
          setLogoPreview(logo || 'default-logo.png');
        }
      } catch (err) {
        notify('Error fetching company data.');
      }
    };

    fetchCompanyData();
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedLogo(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);

    if (formData.mobile.length !== 10) {
      setMobileError('Mobile number must be exactly 10 digits.');
      setIsLoading(false);
      return;
    } else {
      setMobileError('');
    }

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formDataToSend.append(key, value);
        }
      });
      if (selectedLogo) {
        formDataToSend.append('logo', selectedLogo);
      }

      const response = await axiosInstance.patch('api/companies/companies/profile/', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.status === 200) {
        const { logo, ...updatedData } = response.data;
        notify('Company updated successfully!', 'success');
        setFormData(updatedData);
        setOriginalData(updatedData);
        setLogoPreview(logo || 'default-logo.png');
        setSelectedLogo(null);
        setIsEditing(false);
      } else {
        notify('Update failed. Please try again.');
      }
    } catch (error) {
      notify('Failed to update company profile.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(originalData);
    setLogoPreview(originalData.logo || 'default-logo.png');
    setSelectedLogo(null);
    setIsEditing(false);
  };

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="text-center d-flex justify-content-between">
          <h2>Company Profile</h2>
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
            <h3>{formData.company || 'Company Name'}</h3>
            <div style={{ display: 'inline-block', position: 'relative' }}>
              <img
                src={logoPreview}
                alt="Company Logo"
                className="rounded-circle"
                style={{ width: '150px', height: '150px', objectFit: 'cover', border: '2px solid #ddd' }}
              />
              {isEditing && (
                <>
                  <input
                    type="file"
                    id="logoUpload"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                  <div
                    className="rounded-circle d-flex justify-content-center align-items-center"
                    style={{
                      position: 'absolute',
                      bottom: '0',
                      right: '0',
                      backgroundColor: '#fff',
                      padding: '10px',
                      borderRadius: '50%',
                      cursor: 'pointer',
                    }}
                    onClick={() => document.getElementById('logoUpload').click()}
                  >
                    <FontAwesomeIcon icon={faCamera} style={{ fontSize: '20px', color: '#555' }} />
                  </div>
                </>
              )}
            </div>
          </div>

          <CForm onSubmit={handleFormSubmit} noValidate>
            <CRow>
              {Object.keys(formData).map(
                (field) =>
                  field !== 'logo' &&
                  field !== 'id' && (
                    <CCol md="6" key={field} className="mb-3">
                      <CFormLabel>{field.charAt(0).toUpperCase() + field.slice(1)}</CFormLabel>
                      <CFormInput
                        type={
                          field === 'mobile' ? 'tel' : field.includes('email') ? 'email' : 'text'
                        }
                        placeholder={`Enter ${field}`}
                        name={field}
                        value={formData[field] || ''}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                      {field === 'mobile' && mobileError && (
                        <div style={{ color: 'red', fontSize: '12px', marginTop: '5px' }}>
                          {mobileError}
                        </div>
                      )}
                    </CCol>
                  )
              )}
            </CRow>

            {isEditing && (
              <CButton type="submit" color="info" className="w-100 mt-3" disabled={isLoading}>
                {isLoading ? <CSpinner size="sm" /> : 'Update Company'}
              </CButton>
            )}
          </CForm>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default CompanyProfile;