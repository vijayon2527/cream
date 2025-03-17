import React, { useEffect, useState } from "react";
import $ from "jquery";
import "datatables.net";
import "datatables.net-dt/css/dataTables.dataTables.css";
import { CContainer, CTooltip, CSpinner, CButton } from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
import Modal from "../../common/AGPModal";
import axiosInstance from "../../../utils/axiosInstance";
import StudentUpdate from "./StudentUpdate";
import CreateStudent from "./StudentCreate";
import StudentDeleteConfirm from "./StudentDeleteConfirm";
const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/students/students/");
        setStudents(response.data);
      } catch (error) {
        console.error("Error fetching students:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  useEffect(() => {
    if (students.length > 0) {
      const table = $("#studentTable").DataTable();
      return () => {
        table.destroy();
      };
    }
  }, [students]);

  const handleStudentCreated = (newStudent) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  const handleStudentUpdated = (updatedStudent) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === updatedStudent.id ? updatedStudent : student
      )
    );
  };

  const handleStudentDeleted = (studentId) => {
    setStudents((prev) => prev.filter((student) => student.id !== studentId));
  };

  const openModal = (action, student = null) => {
    setModalAction(action);
    setSelectedStudent(student);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedStudent(null);
  };

  return (
    <CContainer fluid className="p-3 bg-light">
      <CTooltip content="Add a Student" placement="top">
        <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
          <CIcon icon={cilUserPlus} />
        </CButton>
      </CTooltip>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <table id="studentTable" className="display">
          <thead>
            <tr>
              <th>#</th>
              <th>Reg Number</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Birthdate</th>
              <th>Gender</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student, index) => (
              <tr key={student.id}>
                <td>{index + 1}</td>
                <td>{student.regnumber}</td>
                <td>{student.first_name}</td>
                <td>{student.last_name}</td>
                <td>{student.date_of_birth}</td>
                <td>{student.gender}</td>
                <td>{student.email}</td>
                <td>{student.mobile}</td>
                <td>
                  <CIcon
                    icon={cilPen}
                    onClick={() => openModal("update", student)}
                    className="text-primary cursor-pointer me-2"
                    title="Update"
                  />
                  <CIcon
                    icon={cilTrash}
                    onClick={() => openModal("delete", student)}
                    className="text-danger cursor-pointer"
                    title="Delete"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal
        isOpen={!!modalAction}
        onClose={closeModal}
        title={{
          create: "Create Student",
          update: "Update Student",
          delete: "Delete Student",
        }[modalAction]}
        size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
      >
        {modalAction === "create" && (
          <CreateStudent onStudentCreated={handleStudentCreated} onClose={closeModal} students={students} />
        )}
        {modalAction === "update" && (
          <StudentUpdate studentId={selectedStudent?.id} onClose={closeModal} onStudentUpdated={handleStudentUpdated} students={students} />
        )}
        {modalAction === "delete" && (
          <StudentDeleteConfirm student={selectedStudent} onClose={closeModal} removeStudent={handleStudentDeleted} />
        )}
      </Modal>
    </CContainer>
  );
};

export default StudentList;
