import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const ConfirmDeleteQuestion = ({ questionId, onDeleteSuccess }) => {
  const [isConfirming, setIsConfirming] = useState(false);

  const handleDelete = async () => {
    try {
      const response = await axios.delete(`/api/assessments/questions/${questionId}/confirm-delete/`, {
        data: { confirm_deletion: true }  // We send the confirmation flag to the backend
      });

      if (response.status === 204) {
        toast.success('Question deleted successfully!');
        onDeleteSuccess();  // Callback to update the UI after deletion
      }
    } catch (error) {
      toast.error('Failed to delete the question.');
      console.error(error);
    }
  };

  return (
    <div>
      <button onClick={() => setIsConfirming(true)} className="btn btn-danger">
        Delete Question
      </button>

      {isConfirming && (
        <div className="confirmation-dialog">
          <p>Are you sure you want to delete this question?</p>
          <button onClick={handleDelete} className="btn btn-danger">
            Yes, Delete
          </button>
          <button onClick={() => setIsConfirming(false)} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default ConfirmDeleteQuestion;
