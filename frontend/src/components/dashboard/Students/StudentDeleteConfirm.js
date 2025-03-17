import React, { useState } from "react";
import { CButton, CSpinner } from "@coreui/react";
import axiosInstance from "../../../utils/axiosInstance";

const StudentDeleteConfirm = ({ student, onClose, removeStudent }) => {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!student) return;
    setLoading(true);
    try {
      await axiosInstance.delete(`/api/students/students/${student.id}/`);
      removeStudent(student.id);
      onClose();
    } catch (error) {
      console.error("Error deleting student:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p>
        Are you sure you want to delete <strong>{student?.firstname} {student?.lastname}</strong>?
      </p>
      <div className="d-flex justify-content-end">
        <CButton color="secondary" onClick={onClose} className="me-2">
          Cancel
        </CButton>
        <CButton color="danger" onClick={handleDelete} disabled={loading}>
          {loading ? <CSpinner size="sm" /> : "Delete"}
        </CButton>
      </div>
    </div>
  );
};

export default StudentDeleteConfirm;
