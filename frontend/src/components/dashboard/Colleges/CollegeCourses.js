import React, { useEffect, useState } from 'react';
import $ from 'jquery';
import 'datatables.net';
import 'datatables.net-dt/css/dataTables.dataTables.css';
import {
  CContainer,
  CSpinner,
  CAlert,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from '@coreui/react';
import axiosInstance from '../../../utils/axiosInstance';
import { toast } from 'react-toastify';

const notify = (message, type = 'error') => toast[type](message);

const CollegeCourses = () => {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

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

  useEffect(() => {
    if (courses.length > 0) {
      const table = $('#collegeCourseTable').DataTable({
        destroy: true,
        retrieve: true,
      });
      return () => {
        table.destroy();
      };
    }
  }, [courses]);

  // Function to fetch students by course ID and open modal
  const fetchStudentsByCourse = async (course) => {
    setSelectedCourse(course);
    setStudents([]); // Clear previous data
    setModalOpen(true); // Open the modal

    try {
      const response = await axiosInstance.get(`/api/students/courses/${course.id}/`);
      if (response.data) {
        setStudents(response.data.students);
      }
    } catch (error) {
      notify('Error fetching students for this course.');
    }
  };

  if (isLoading) return <CSpinner color="primary" />;

  return (
    <CContainer fluid className="p-3 bg-light">
      <h4 className="mb-3">College Courses</h4>

      {error ? (
        <CAlert color="danger">{error}</CAlert>
      ) : (
        <table id="collegeCourseTable" className="display">
          <thead>
            <tr>
              <th>#</th>
              <th>Course Name</th>
              <th>Code</th>
              <th>Highlights</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {courses.length > 0 ? (
              courses.map((course, index) => (
                <tr key={course.id}>
                  <td>{index + 1}</td>
                  {/* 🔗 Clickable Course Name */}
                  <td>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        fetchStudentsByCourse(course);
                      }}
                      className="text-primary"
                      style={{ textDecoration: 'none', cursor: 'pointer' }} // Updated style here
                    >
                      {course.name || '-'}
                    </a>
                  </td>
                  <td>{course.code || '-'}</td>
                  <td>{course.highlights || '-'}</td>
                  <td>{course.date ? new Date(course.date).toLocaleDateString() : '-'}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center">No courses available</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {/* Student List Modal */}
      <CModal visible={modalOpen} onClose={() => setModalOpen(false)} size="lg">
        <CModalHeader>
          <CModalTitle>Students Enrolled in {selectedCourse?.name}</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {students.length === 0 ? (
            <p>No students enrolled.</p>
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
                {students.map((student, index) => (
                  <tr key={student.id}>
                    <td>{index + 1}</td>
                    <td>{student.regnumber || '-'}</td>
                    <td>{student.first_name} {student.last_name}</td>
                    <td>{student.email || '-'}</td>
                    <td>{student.mobile || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setModalOpen(false)}>Close</CButton>
        </CModalFooter>
      </CModal>
    </CContainer>
  );
};

export default CollegeCourses;
