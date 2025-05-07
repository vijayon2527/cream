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
import { faCamera } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import axiosInstance from '../../../utils/axiosInstance';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // Import Quill's CSS for styling the editor

const notify = (message, type = 'error') => toast[type](message);

const CompanyProfileUpdate = () => {
  const [formData, setFormData] = useState({
    companyid: '',  // Add companyid here
    company: '',
    company_type: '',
    business: '',
    address: '',
    city: '',
    state: '',
    recruiter: '',
    mobile: '',
    recruiter_email: '',
    description: '', // New field for company description
  });

  const [isLoading, setIsLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [mobileError, setMobileError] = useState('');
  const navigate = useNavigate(); // Initialize useNavigate

  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        const response = await axiosInstance.get('api/companies/companies/profile/');
        if (response.data) {
          const { logo, id, companyid, description, ...rest } = response.data; // Ensure companyid is set
          setFormData({ companyid, description, ...rest });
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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedLogo(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleDescriptionChange = (value) => {
    setFormData((prev) => ({ ...prev, description: value }));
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
        const { logo, id, companyid, description, ...updatedData } = response.data; // Ensure companyid is updated correctly
        notify('Company profile updated successfully!', 'success');
        setFormData({ companyid, description, ...updatedData });
        setLogoPreview(logo || 'default-logo.png');
        setSelectedLogo(null);
        navigate("/dashboard/companies-profile"); // Navigate to company profile detail after update
      } else {
        notify('Update failed. Please try again.');
      }
    } catch (error) {
      notify('Failed to update company profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="">
          <h2>Company Profile</h2>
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
              <input
                type="file"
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
                onClick={() => document.querySelector('input[type="file"]').click()}
              >
                <FontAwesomeIcon icon={faCamera} style={{ fontSize: '20px', color: '#555' }} />
              </div>
            </div>
          </div>

          <CForm onSubmit={handleFormSubmit} noValidate>
            <CRow>
              {Object.keys(formData).map((field) => (
                field !== 'companyid' && field !== 'description' ? (
                  <CCol md="6" key={field} className="mb-3">
                    <CFormLabel>{field.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</CFormLabel>
                    <CFormInput
                      type={field === 'mobile' ? 'tel' : field.toLowerCase().includes('email') ? 'email' : 'text'}
                      placeholder={`Enter ${field.replace(/_/g, ' ')}`}
                      name={field}
                      value={formData[field] || ''}
                      onChange={handleInputChange}
                    />
                    {field === 'mobile' && mobileError && (
                      <div style={{ color: 'red', fontSize: '12px', marginTop: '5px' }}>
                        {mobileError}
                      </div>
                    )}
                  </CCol>
                ) : null
              ))}
            </CRow>

            {/* Description Field */}
            <CRow>
              <CCol md="12" className="mb-3">
                <CFormLabel>Description</CFormLabel>
                <ReactQuill
                  value={formData.description}
                  onChange={handleDescriptionChange}
                  modules={{
                    toolbar: [
                      [{ 'header': '1' }, { 'header': '2' }, { 'font': [] }],
                      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                      [{ 'align': [] }],
                      ['bold', 'italic', 'underline'],
                      ['link'],
                      [{ 'indent': '-1' }, { 'indent': '+1' }],
                      ['clean'],
                    ],
                  }}
                />
              </CCol>
            </CRow>

            <CButton type="submit" color="info" className="w-100 mt-3" disabled={isLoading}>
              {isLoading ? <CSpinner size="sm" /> : 'Update Company'}
            </CButton>
          </CForm>

          {/* Back to Profile button moved to top right */}
          <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
            <CButton
              color="secondary"
              onClick={() => navigate("/dashboard/companies-profile")} // Go back to the company profile page
            >
              Back to Profile
            </CButton>
          </div>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default CompanyProfileUpdate;
