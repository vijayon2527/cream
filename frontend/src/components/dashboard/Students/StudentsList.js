import React, { useEffect, useState } from "react";
import $ from "jquery";
import "datatables.net";
import "datatables.net-dt/css/dataTables.dataTables.css";
import { CContainer, CSpinner, CAlert } from "@coreui/react";
import axiosInstance from "../../../utils/axiosInstance";

const StudentsList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axiosInstance.get("/api/students/students-list/");
        setStudents(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError("Error fetching students.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  useEffect(() => {
    if (students.length > 0) {
      const table = $("#studentsTable").DataTable({ destroy: true, retrieve: true });
      return () => table.destroy();
    }
  }, [students]);

  if (loading) return <CSpinner color="primary" />;

  return (
    <CContainer fluid className="p-3 bg-light">
      <h4 className="mb-3">Students List</h4>

      {error ? (
        <CAlert color="danger">{error}</CAlert>
      ) : (
        <table id="studentsTable" className="display">
          <thead>
            <tr>
              <th>#</th>
              <th>Reg Number</th>
              <th>Name</th>
              <th>College ID</th>
              <th>Course ID</th>
              <th>Email</th>
              <th>Gender</th>
              <th>Mobile</th>
            </tr>
          </thead>
          <tbody>
            {students.length > 0 ? (
              students.map((student, index) => (
                <tr key={student.id}>
                  <td>{index + 1}</td>
                  <td>{student.regnumber || "-"}</td>
                  <td>{student.first_name} {student.last_name}</td>
                  <td>{student.collegeid || "-"}</td>
                  <td>{student.courseid || "-"}</td>
                  <td>{student.email || "-"}</td>
                  <td>{student.gender}</td>
                  <td>{student.mobile || "-"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center">No students found.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </CContainer>
  );
};

export default StudentsList;
