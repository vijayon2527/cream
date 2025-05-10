import React, { useState, useEffect } from 'react';
import {
  CForm,
  CFormInput,
  CButton,
  CFormFeedback,
  CContainer,
  CSpinner,
  CFormLabel,
} from '@coreui/react';
import { toast } from 'react-toastify';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import axiosInstance from '../../../utils/axiosInstance';

const notify = (message) => toast(message);

const CourseUpdate = ({ onCourseUpdated, courseId, onClose }) => {
  const [formData, setFormData] = useState({
    courseName: '',
    courseCode: '',
    courseHighlights: '',
  });

  const [formErrors, setFormErrors] = useState({
    courseName: '',
    courseCode: '',
  });

  const [isFormValidated, setIsFormValidated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (courseId) {
      const fetchCourseData = async () => {
        try {
          const response = await axiosInstance.get(`api/courses/courses/${courseId}/`);
          setFormData({
            courseName: response.data.name,
            courseCode: response.data.code,
            courseHighlights: response.data.highlights || '',
            courseDate: response.data.date,
          });
        } catch (err) {
          notify('Error fetching course data.');
        }
      };
      fetchCourseData();
    }
  }, [courseId]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));

    setFormErrors((prevState) => ({
      ...prevState,
      [name]: '',
    }));
  };

  const handleQuillChange = (value) => {
    setFormData((prevState) => ({
      ...prevState,
      courseHighlights: value,
    }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    let isValid = true;
    const errors = {};

    if (!formData.courseName.trim()) {
      errors.courseName = 'Course name is required.';
      isValid = false;
    }
    if (!formData.courseCode.trim()) {
      errors.courseCode = 'Course code is required.';
      isValid = false;
    }

    setFormErrors(errors);

    if (!isValid) {
      setIsFormValidated(false);
      return;
    }

    setIsFormValidated(true);
    setIsLoading(true);

    try {
      const response = await axiosInstance.put(`api/courses/courses/${courseId}/`, {
        name: formData.courseName,
        code: formData.courseCode,
        highlights: formData.courseHighlights,
        date: formData.courseDate,
      });
      notify('Course updated successfully!');
      if (onCourseUpdated) onCourseUpdated(response.data);
      if (onClose) onClose();
    } catch (err) {
      const errorData = err.response?.data || {};
      const errors = { ...formErrors };
      if (errorData.name) {
        errors.courseName = errorData.name[0];
        notify(errorData.name[0]);
      }
      if (errorData.code) {
        errors.courseCode = errorData.code[0];
        notify(errorData.code[0]);
      }
      setFormErrors(errors);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CContainer>
      <CForm onSubmit={handleFormSubmit} noValidate>
        <div className="mb-3">
          <CFormLabel>Course Name *</CFormLabel>
          <CFormInput
            type="text"
            placeholder="Enter course name"
            name="courseName"
            value={formData.courseName}
            onChange={handleInputChange}
            invalid={!!formErrors.courseName}
            required
          />
          <CFormFeedback invalid>{formErrors.courseName}</CFormFeedback>
        </div>

        <div className="mb-3">
          <CFormLabel>Course Code *</CFormLabel>
          <CFormInput
            type="text"
            placeholder="Enter course code"
            name="courseCode"
            value={formData.courseCode}
            onChange={handleInputChange}
            invalid={!!formErrors.courseCode}
            required
          />
          <CFormFeedback invalid>{formErrors.courseCode}</CFormFeedback>
        </div>

        <div className="mb-3">
          <CFormLabel>Course Highlights</CFormLabel>
          <ReactQuill
            theme="snow"
            value={formData.courseHighlights}
            onChange={handleQuillChange}
            placeholder="Enter course highlights"
          />
        </div>

        <CButton type="submit" color="info" className="w-100" disabled={isLoading}>
          {isLoading ? <CSpinner size="sm" /> : 'Update Course'}
        </CButton>
      </CForm>
    </CContainer>
  );
};

export default CourseUpdate;
