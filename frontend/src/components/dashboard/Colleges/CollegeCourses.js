import React, { useEffect, useState } from 'react';
import $ from 'jquery';
import 'datatables.net';
import 'datatables.net-dt/css/dataTables.dataTables.css';
import { CContainer, CTooltip, CSpinner, CButton } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilUserPlus, cilPen, cilTrash } from '@coreui/icons';
import axiosInstance from '../../../utils/axiosInstance';

const CollegeCourses = () => {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCollegeCourses = async () => {
      try {
        const response = await axiosInstance.get('/api/instutions/college/courses/');
        setCourses(response.data.courses);
      } catch (error) {
        console.error('Error fetching courses:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCollegeCourses();
  }, []);

  useEffect(() => {
    if (courses.length > 0) {
      $('#collegeCourseTable').DataTable();
    }
  }, [courses]);

  const fetchStudentsByCourse = async (course) => {
    setSelectedCourse(course);
    setStudents([]);
    try {
      const response = await axiosInstance.get(`/api/students/courses/${course.id}/`);
      setStudents(response.data.students);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  return (
    <CContainer fluid className="p-3 bg-light">
      <h4 className="mb-3">College Courses</h4>
      {isLoading ? (
        <CSpinner color="primary" />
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
            {courses.map((course, index) => (
              <tr key={course.id} onClick={() => fetchStudentsByCourse(course)} style={{ cursor: 'pointer' }}>
                <td>{index + 1}</td>
                <td className="text-primary">{course.name || '-'}</td>
                <td>{course.code || '-'}</td>
                <td>{course.highlights || '-'}</td>
                <td>{course.date ? new Date(course.date).toLocaleDateString() : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedCourse && (
        <div className="mt-4">
          <h5>Students Enrolled in {selectedCourse.name}</h5>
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
              {students.length === 0 ? (
                <tr><td colSpan="5" className="text-center">No students enrolled.</td></tr>
              ) : (
                students.map((student, index) => (
                  <tr key={student.id}>
                    <td>{index + 1}</td>
                    <td>{student.regnumber || '-'}</td>
                    <td>{student.first_name} {student.last_name}</td>
                    <td>{student.email || '-'}</td>
                    <td>{student.mobile || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </CContainer>
  );
};

export default CollegeCourses;
