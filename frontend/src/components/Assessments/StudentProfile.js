import React, { useState, useEffect } from 'react';
import {
  CForm, CButton, CContainer, CSpinner, CFormLabel, CRow, CCol, CFormInput, CCard, CCardBody, CCardHeader
} from '@coreui/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPencilAlt, faArrowLeft, faCamera } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';
import axiosInstance from '../../utils/axiosInstance';

const StudentProfile = () => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    regnumber: '',
    date_of_birth: '',
    gender: '',
    aadhar: '',
    email: '',
    mobile: '',
    course_name: '',
    college: '',
  });

  const [originalData, setOriginalData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mobileError, setMobileError] = useState('');
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedProfilePic, setSelectedProfilePic] = useState(null);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const response = await axiosInstance.get('/api/students/student/profile/');
        const {
          first_name, last_name, regnumber, email, mobile,
          date_of_birth, gender, aadhar, course_name, college, profile_pic
        } = response.data;
  
        const cleanedData = {
          first_name,
          last_name,
          regnumber,
          email,
          date_of_birth,
          gender,
          aadhar,
          mobile,
          course_name,
          college,
        };
  
        setFormData(cleanedData);
        setOriginalData(cleanedData); // store only the clean fields
        setLogoPreview(profile_pic || 'https://via.placeholder.com/150');
      } catch (err) {
        toast.error('Failed to load student data.');
      }
    };
  
    fetchStudentData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setFormData(originalData);
    setIsEditing(false);
    setMobileError('');
    setSelectedProfilePic(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (formData.mobile.length !== 10) {
      setMobileError('Mobile number must be 10 digits.');
      setIsLoading(false);
      return;
    } else {
      setMobileError('');
    }

    try {
      const dataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          dataToSend.append(key, value);
        }
      });
      if (selectedProfilePic) {
        dataToSend.append('profile_pic', selectedProfilePic);
      }

      const response = await axiosInstance.put('/api/students/student/profile/', dataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Student profile updated successfully!');
      setOriginalData(response.data);
      setIsEditing(false);
      setLogoPreview(response.data.profile_pic);
      setSelectedProfilePic(null);
    } catch (error) {
      toast.error('Update failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedProfilePic(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="d-flex justify-content-between align-items-center">
          <h2>Student Profile</h2>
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
        <div className="d-flex justify-content-center mb-4 position-relative" style={{ width: '150px', margin: '0 auto' }}>
            <img
              src={logoPreview}
              alt="Profile"
              className="rounded-circle"
              style={{
                width: '150px',
                height: '150px',
                objectFit: 'cover',
                border: '3px solid #ccc',
              }}
            />
            {isEditing && (
              <label
                htmlFor="profilePicUpload"
                style={{
                  position: 'absolute',
                  bottom: '10px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  backgroundColor: '#fff',
                  padding: '8px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  boxShadow: '0 0 6px rgba(0, 0, 0, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                }}
              >
                <FontAwesomeIcon icon={faCamera} style={{ fontSize: '20px', color: '#555' }} />
              </label>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
              id="profilePicUpload"
            />
          </div>

          <CForm onSubmit={handleSubmit}>
            <CRow>
              {Object.entries(formData).map(([key, value]) => (
                <CCol md="6" key={key} className="mb-3">
                  <CFormLabel htmlFor={key}>{key.replace('_', ' ').toUpperCase()}</CFormLabel>
                  <CFormInput
                    id={key}
                    name={key}
                    type={key === 'email' ? 'email' : key === 'mobile' ? 'tel' : 'text'}
                    value={value}
                    onChange={handleChange}
                    disabled={
                      !isEditing || ['regnumber', 'course_name', 'college'].includes(key)
                    }
                    placeholder={`Enter ${key}`}
                  />
                  {key === 'mobile' && mobileError && (
                    <small style={{ color: 'red' }}>{mobileError}</small>
                  )}
                </CCol>
              ))}
            </CRow>
            {isEditing && (
              <CButton type="submit" color="info" className="w-100 mt-3" disabled={isLoading}>
                {isLoading ? <CSpinner size="sm" /> : 'Update Profile'}
              </CButton>
            )}
          </CForm>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default StudentProfile;
