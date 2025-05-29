import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; // import useNavigate
import axiosInstance from '../../utils/axiosInstance';
import {
  CCard, CCardBody, CCardHeader, CRow, CCol, CSpinner, CAlert, CButton,
} from '@coreui/react';

// Reusable row display component
const InfoRow = ({ label, value }) => (
  <CRow className="mb-2">
    <CCol md={12}>
      <strong>{label}:</strong> {value || 'N/A'}
    </CCol>
  </CRow>
);

const ApplicantDetail = () => {
  const { id } = useParams(); // expects route /applicants/:id
  const navigate = useNavigate(); // initialize navigate
  const [applicant, setApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosInstance.get(`/api/companies/companies/applicants/${id}/`)
      .then((res) => setApplicant(res.data))
      .catch(() => setError('Failed to load applicant details.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <CSpinner />;
  if (error) return <CAlert color="danger">{error}</CAlert>;
  if (!applicant) return null;

  return (
    <CCard className="p-3">
      <CCardHeader className="d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Applicant Details</h5>
        <CButton color="secondary" onClick={() => navigate(-1)}>← Back</CButton>
        {/* OR use navigate('/dashboard/applications') for explicit path */}
      </CCardHeader>
      <CCardBody>
        <InfoRow label="Full Name" value={`${applicant.first_name} ${applicant.last_name}`} />
        <InfoRow label="Email" value={applicant.email} />
        <InfoRow label="Phone Number" value={applicant.phone_number} />
        <InfoRow label="Address" value={applicant.address} />
        <InfoRow
          label="Resume"
          value={
            applicant.resume ? (
              <a href={applicant.resume} target="_blank" rel="noopener noreferrer">
                View Resume
              </a>
            ) : 'No Resume'
          }
        />
        <InfoRow
          label="Applied On"
          value={applicant.applied_on ? new Date(applicant.applied_on).toLocaleString() : 'N/A'}
        />
      </CCardBody>
    </CCard>
  );
};

export default ApplicantDetail;
