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
} from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../utils/axiosInstance';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const notify = (message) => toast(message);

const InternshipUpdate = ({ onInternshipUpdated, internshipId, onClose }) => {
  const [formData, setFormData] = useState({
    internshipTitle: '',
    jobDescription: '',
    jobCode: '',
    qualification: '',
    skills: '',
    experience: '',
    positions: '',
    salary: '',
    selectionMode: '',
    jobLocation: '',
    lastDate: '',
    company: '', // company ID
  });

  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (internshipId) {
      const fetchInternshipData = async () => {
        try {
          const response = await axiosInstance.get(
            `/api/companies/companies/internships/${internshipId}/`
          );
          const data = response.data;
          setFormData({
            internshipTitle: data.job_title || '',
            jobDescription: data.job_description || '',
            jobCode: data.job_code || '',
            qualification: data.qualification || '',
            skills: data.skills || '',
            experience: data.experience || '',
            positions: data.positions || '',
            salary: data.salary || '',
            selectionMode: data.selection_mode || '',
            jobLocation: data.job_location || '',
            lastDate: data.last_date || '',
            company: data.company || '',
          });
        } catch (err) {
          notify('Error fetching internship data.');
        }
      };
      fetchInternshipData();
    }
  }, [internshipId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!formData.internshipTitle?.trim()) errors.internshipTitle = 'Internship title is required.';
    if (!formData.jobCode?.trim()) errors.jobCode = 'Job code is required.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        job_title: formData.internshipTitle,
        job_description: formData.jobDescription,
        job_code: formData.jobCode,
        qualification: formData.qualification,
        skills: formData.skills,
        experience: formData.experience,
        positions: formData.positions,
        salary: formData.salary,
        selection_mode: formData.selectionMode,
        job_location: formData.jobLocation,
        last_date: formData.lastDate,
        company: formData.company,
      };

      const response = await axiosInstance.put(
        `/api/companies/companies/internships/${internshipId}/`,
        payload
      );

      notify('Internship updated successfully!');
      onInternshipUpdated?.(response.data);
      onClose?.();
    } catch (err) {
      const errorData = err.response?.data || {};
      const errors = {};
      if (errorData.job_title) {
        errors.internshipTitle = errorData.job_title[0];
        notify(errorData.job_title[0]);
      }
      setFormErrors(errors);
    } finally {
      setIsLoading(false);
    }
  };

  const fields = [
    { label: 'Internship Title *', name: 'internshipTitle', required: true },
    { label: 'Internship Code *', name: 'jobCode', required: true },
    { label: 'Qualification', name: 'qualification' },
    { label: 'Skills', name: 'skills', textarea: true },
    { label: 'Experience', name: 'experience' },
    { label: 'Positions Available', name: 'positions', type: 'number' },
    { label: 'Salary', name: 'salary', type: 'number' },
    { label: 'Selection Mode', name: 'selectionMode' },
    { label: 'Job Location', name: 'jobLocation' },
    { label: 'Last Date', name: 'lastDate', type: 'date' },
    // jobDescription field is handled separately with ReactQuill
  ];

  return (
    <CContainer>
      <CForm onSubmit={handleFormSubmit} noValidate>
        {fields.map(({ label, name, type = 'text', required, textarea }) => (
          <div className="mb-3" key={name}>
            <CFormLabel>{label}</CFormLabel>
            {textarea ? (
              <CFormTextarea
                name={name}
                value={formData[name] || ''}
                onChange={handleInputChange}
                rows={4}
                placeholder={`Enter ${label.toLowerCase()}`}
                invalid={!!formErrors[name]}
              />
            ) : (
              <CFormInput
                type={type}
                name={name}
                value={formData[name] || ''}
                onChange={handleInputChange}
                placeholder={`Enter ${label.toLowerCase()}`}
                invalid={!!formErrors[name]}
                required={required}
              />
            )}
            <CFormFeedback invalid>{formErrors[name]}</CFormFeedback>
          </div>
        ))}

        {/* Rich Text Editor for Job Description */}
        <div className="mb-3">
          <CFormLabel>Internship Description</CFormLabel>
          <ReactQuill
            theme="snow"
            value={formData.jobDescription}
            onChange={(content) =>
              setFormData((prev) => ({
                ...prev,
                jobDescription: content,
              }))
            }
            className={formErrors.jobDescription ? 'is-invalid' : ''}
          />
          {formErrors.jobDescription && (
            <div className="invalid-feedback d-block">
              {formErrors.jobDescription}
            </div>
          )}
        </div>

        <CButton type="submit" color="info" className="w-100" disabled={isLoading}>
          {isLoading ? <CSpinner size="sm" /> : 'Update Internship'}
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default InternshipUpdate;
