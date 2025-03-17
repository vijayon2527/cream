import React, { useEffect, useState } from "react";
import {
  CContainer,
  CTable,
  CTableHead,
  CTableBody,
  CTableRow,
  CTableHeaderCell,
  CTableDataCell,
  CSpinner,
  CButton,
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter
} from "@coreui/react";
import axiosInstance from "../../../utils/axiosInstance";

const StudentsList = () => {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/colleges/");
        setColleges(response.data);
      } catch (error) {
        console.error("Error fetching colleges:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, []);

  const fetchStudents = async (collegeId) => {
    try {
      const response = await axiosInstance.get(`/api/students/students-list/?college_id=${collegeId}`);
      setStudents(Array.isArray(response.data) ? response.data : []);
      setSelectedCollege(collegeId);
      setModalVisible(true);
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);  // Fallback to an empty array in case of error
    }
  };

  if (loading) return <CSpinner color="primary" />;

  return (
    <CContainer fluid>
      <h4>Colleges</h4>
      <CTable striped bordered hover>
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>#</CTableHeaderCell>
            <CTableHeaderCell>College Name</CTableHeaderCell>
            <CTableHeaderCell>Actions</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {colleges.map((college, index) => (
            <CTableRow key={college.id}>
              <CTableDataCell>{index + 1}</CTableDataCell>
              <CTableDataCell>{college.college}</CTableDataCell>
              <CTableDataCell>
                <CButton color="primary" onClick={() => fetchStudents(college.id)}>
                  View Students
                </CButton>
              </CTableDataCell>
            </CTableRow>
          ))}
        </CTableBody>
      </CTable>

      {/* Student List Modal */}
      <CModal visible={modalVisible} onClose={() => setModalVisible(false)} size="lg">
        <CModalHeader>Student List</CModalHeader>
        <CModalBody style={{ maxHeight: "400px", overflowY: "auto" }}>
          {students.length === 0 ? (
            <p>No students found.</p>
          ) : (
            <div style={{ maxHeight: "350px", overflowY: "auto" }}>
              <CTable striped bordered hover>
                <CTableHead style={{ position: "sticky", top: "0", backgroundColor: "#fff", zIndex: 1 }}>
                  <CTableRow>
                    <CTableHeaderCell>#</CTableHeaderCell>
                    <CTableHeaderCell>Reg Number</CTableHeaderCell>
                    <CTableHeaderCell>Name</CTableHeaderCell>
                    <CTableHeaderCell>Email</CTableHeaderCell>
                    <CTableHeaderCell>Mobile</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {students.map((student, index) => (
                    <CTableRow key={student.id}>
                      <CTableDataCell>{index + 1}</CTableDataCell>
                      <CTableDataCell>{student.regnumber}</CTableDataCell>
                      <CTableDataCell>{`${student.first_name} ${student.last_name}`}</CTableDataCell>
                      <CTableDataCell>{student.email}</CTableDataCell>
                      <CTableDataCell>{student.mobile}</CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </div>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setModalVisible(false)}>Close</CButton>
        </CModalFooter>
      </CModal>
    </CContainer>
  );
};

export default StudentsList;
