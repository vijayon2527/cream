import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { toast } from 'react-toastify';

const notify = (msg) => toast.error(msg);  // Show error as toast

const ApplyInternship = () => {
  const { internshipId } = useParams();
  const [internship, setInternship] = useState(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    address: '',
    resume: null,
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance
      .get(`/api/internships/${internshipId}/`)
      .then((res) => setInternship(res.data))
      .catch((err) => console.error(err));
  }, [internshipId]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: files ? files[0] : value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-Z\s]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;
    const allowedFileTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required.';
    } else if (!nameRegex.test(formData.first_name)) {
      newErrors.first_name = 'Only letters  and spaces allowed in First name.';
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required.';
    } else if (!nameRegex.test(formData.last_name)) {
      newErrors.last_name = 'Only letters  and spaces allowed in Last name.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Invalid email format.';
    }

    if (!formData.phone_number.trim()) {
      newErrors.phone_number = 'Phone number is required.';
    } else if (!phoneRegex.test(formData.phone_number)) {
      newErrors.phone_number = 'Phone number must be 10 digits.';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required.';
    }

    if (!formData.resume) {
      newErrors.resume = 'Resume is required.';
    } else if (!allowedFileTypes.includes(formData.resume.type)) {
      newErrors.resume = 'Only PDF, DOC, DOCX formats are allowed.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    const submissionData = new FormData();
    for (let key in formData) {
      submissionData.append(key, formData[key]);
    }
    submissionData.append('internship', internshipId);

    try {
      await axiosInstance.post('/api/companies/companies/applicants/', submissionData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Application submitted successfully!');
      navigate('/internships');
    } catch (error) {
      if (error.response && error.response.data) {
        const backendErrors = error.response.data;
        if (typeof backendErrors === 'string') {
          notify(backendErrors);
        } else {
          Object.values(backendErrors).flat().forEach((msg) => notify(msg));
        }
      } else {
        notify('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!internship) return <p>Loading internship details...</p>;

  return (
    <div className="container" style={{ maxWidth: '600px', marginTop: '30px' }}>
      <h2 className="mb-4">Apply for Intership: {internship.job_title}</h2>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="mb-3">
          <label>First Name</label>
          <input
            type="text"
            name="first_name"
            className="form-control"
            value={formData.first_name}
            onChange={handleChange}
          />
          {errors.first_name && <small className="text-danger">{errors.first_name}</small>}
        </div>

        <div className="mb-3">
          <label>Last Name</label>
          <input
            type="text"
            name="last_name"
            className="form-control"
            value={formData.last_name}
            onChange={handleChange}
          />
          {errors.last_name && <small className="text-danger">{errors.last_name}</small>}
        </div>

        <div className="mb-3">
          <label>Email</label>
          <input
            type="email"
            name="email"
            className="form-control"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <small className="text-danger">{errors.email}</small>}
        </div>

        <div className="mb-3">
          <label>Phone Number</label>
          <input
            type="text"
            name="phone_number"
            className="form-control"
            value={formData.phone_number}
            onChange={handleChange}
          />
          {errors.phone_number && <small className="text-danger">{errors.phone_number}</small>}
        </div>

        <div className="mb-3">
          <label>Address</label>
          <textarea
            name="address"
            className="form-control"
            rows="3"
            value={formData.address}
            onChange={handleChange}
          ></textarea>
          {errors.address && <small className="text-danger">{errors.address}</small>}
        </div>

        <div className="mb-3">
          <label>Resume (PDF, DOC, DOCX)</label>
          <input
            type="file"
            name="resume"
            className="form-control"
            accept=".pdf,.doc,.docx"
            onChange={handleChange}
          />
          {errors.resume && <small className="text-danger">{errors.resume}</small>}
        </div>

        <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
};

export default ApplyInternship;