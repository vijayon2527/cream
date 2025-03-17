import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  CContainer,
  CSpinner,
  CAlert,
} from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../../utils/axiosInstance';

const notify = (message, type = 'error') => toast[type](message);

const StudentsByCourse = () => {
  const { courseId } = useParams(); // ✅ Get course ID from URL
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axiosInstance.get(`/api/students/courses/${courseId}/`);
        console.log("Fetched Students:", response.data);
        if (response.data) {
          setStudents(response.data.students);
        }
      } catch (err) {
        setError('Error fetching students.');
        notify('Error fetching students.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudents();
  }, [courseId]);

  if (isLoading) return <CSpinner color="primary" />;

  return (
    <CContainer fluid className="p-3 bg-light">
      <h4 className="mb-3">Students Enrolled in Course</h4>

      {error ? (
        <CAlert color="danger">{error}</CAlert>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>#</th>
              <th>Reg Number</th>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
            </tr>
          </thead>
          <tbody>
            {students.length > 0 ? (
              students.map((student, index) => (
                <tr key={student.id}>
                  <td>{index + 1}</td>
                  <td>{student.regnumber || '-'}</td>
                  <td>{student.first_name} {student.last_name}</td>
                  <td>{student.email || '-'}</td>
                  <td>{student.mobile || '-'}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center">No students enrolled</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </CContainer>
  );
};

export default StudentsByCourse;
