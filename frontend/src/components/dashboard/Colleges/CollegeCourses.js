import React, { useState, useEffect } from 'react';
import { CListGroup, CListGroupItem, CSpinner, CAlert } from '@coreui/react';
import axiosInstance from '../../../utils/axiosInstance';
import { toast } from 'react-toastify';

const notify = (message, type = "error") => toast[type](message);

const CollegeCourses = () => {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCollegeCourses = async () => {
      try {
        const response = await axiosInstance.get('/api/instutions/college/courses/');
        if (response.data) {
          setCourses(response.data.courses);
        }
      } catch (err) {
        setError('Error fetching available courses.');
        notify('Error fetching available courses.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCollegeCourses();
  }, []);

  if (isLoading) return <CSpinner color="primary" />;

  return (
    <div>
      <h4 className="mb-3">Available Courses</h4>
      {error ? (
        <CAlert color="danger">{error}</CAlert>
      ) : (
        <CListGroup>
          {courses.length > 0 ? (
            courses.map((course) => (
              <CListGroupItem key={course.id}>{course.name}</CListGroupItem>
            ))
          ) : (
            <CListGroupItem>No courses available</CListGroupItem>
          )}
        </CListGroup>
      )}
    </div>
  );
};

export default CollegeCourses;
