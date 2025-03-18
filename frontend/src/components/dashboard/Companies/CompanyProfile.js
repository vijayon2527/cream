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
import axiosInstance from '../../../utils/axiosInstance';

const notify = (message, type = 'error') => toast[type](message);
const BASE_URL = "http://127.0.0.1:8000";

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
    logo: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedLogo, setSelectedLogo] = useState(null);

  useEffect(() => {
    const fetchCompanyData = async () => {
      setIsLoading(true);
      try {
        const response = await axiosInstance.get('api/companies/companies/profile/');

        if (response.data && typeof response.data === 'object') {
          const { id, date, ...filteredData } = response.data;
          setFormData(filteredData);
          if (filteredData.logo) {
            setLogoPreview(filteredData.logo.startsWith('http') ? filteredData.logo : `${BASE_URL}${filteredData.logo}`);
          }
        } else {
          notify("Invalid company data received from server.");
        }
      } catch (error) {
        console.error("Error fetching company data:", error);
        notify("Error fetching company data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompanyData();
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedLogo(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value);
      });
      if (selectedLogo) {
        formDataToSend.append('logo', selectedLogo);
      }

      const response = await axiosInstance.patch('api/companies/companies/profile/', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.status === 200) {
        notify('Company updated successfully!', 'success');
        setFormData(response.data);
        if (response.data.logo) {
          setLogoPreview(response.data.logo.startsWith('http') ? response.data.logo : `${BASE_URL}${response.data.logo}`);
        }
      } else {
        notify('Update failed. Please try again.');
      }
    } catch (error) {
      console.error("Update error:", error.response ? error.response.data : error);
      notify('Failed to update company profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="text-center">
          <h2>Company Profile</h2>
        </CCardHeader>
        <CCardBody>
          <div className="text-center mb-4">
            <h3>{formData.company || 'Company Name'}</h3>
            <div style={{ display: 'inline-block', position: 'relative' }}>
              <img
                src={logoPreview || 'https://via.placeholder.com/150'}
                alt="Company Logo"
                className="rounded-circle"
                style={{ width: '150px', height: '150px', objectFit: 'cover', border: '2px solid #ddd' }}
              />
              <input type="file" id="logoUpload" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
              <div
                className="rounded-circle d-flex justify-content-center align-items-center"
                style={{ position: 'absolute', bottom: '0', right: '0', backgroundColor: '#fff', padding: '10px', borderRadius: '50%', cursor: 'pointer' }}
                onClick={() => document.getElementById('logoUpload').click()}
              >
                <FontAwesomeIcon icon={faCamera} style={{ fontSize: '20px', color: '#555' }} />
              </div>
            </div>
          </div>

          <CForm onSubmit={handleFormSubmit} noValidate>
            <CRow>
              {Object.keys(formData).map((field) => (
                field !== 'logo' && field !== 'id' && field !== 'date' && (
                  <CCol md="6" key={field} className="mb-3">
                    <CFormLabel>{field.charAt(0).toUpperCase() + field.slice(1)}</CFormLabel>
                    <CFormInput
                      type={field.includes('email') ? 'email' : 'text'}
                      placeholder={`Enter ${field}`}
                      name={field}
                      value={formData[field] || ''}
                      onChange={handleInputChange}
                    />
                  </CCol>
                )
              ))}
            </CRow>
            <CButton type="submit" color="info" className="w-100 mt-3" disabled={isLoading}>
              {isLoading ? <CSpinner size="sm" /> : 'Update Company'}
            </CButton>
          </CForm>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default CompanyProfile;
