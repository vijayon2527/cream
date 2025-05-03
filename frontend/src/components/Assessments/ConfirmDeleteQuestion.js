import React, { useState } from "react";
import { CButton, CSpinner } from "@coreui/react";
import axiosInstance from "../../utils/axiosInstance";

const ConfirmDeleteQuestion = ({ question, onClose, removeQuestion }) => {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!question) return;
    setLoading(true);
    try {
      await axiosInstance.delete(`/api/assessments/questions/${question.id}/`);
      removeQuestion(question.id);
      onClose();
    } catch (error) {
      console.error("Error deleting question:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p>
        Are you sure you want to delete the question: <strong>{question?.content}</strong>?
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

export default ConfirmDeleteQuestion;

