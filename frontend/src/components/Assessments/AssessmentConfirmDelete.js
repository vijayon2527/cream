import React from 'react';
import { CButton } from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../utils/axiosInstance';

const AssessmentDeleteConfirm = ({ assessment, onClose, removeAssessment }) => {
  // Function to show notifications
  const notify = (msg) => toast(msg);

  // Handle delete action
  const handleDelete = async () => {
    try {
      // Send delete request to API
      await axiosInstance.delete(`/api/assessments/assessments/${assessment.id}/`);
      notify("Assessment deleted successfully!");

      // Call the function passed from parent to update the assessment list
      removeAssessment(assessment.id); // Remove the assessment from the list

      // Close the modal
      onClose();
    } catch (err) {
      console.error("Error deleting assessment:", err);
      notify("Failed to delete assessment.");
    } finally {
      console.log('Delete action completed');
    }
  };

  return (
    <div>
      {/* Confirmation message */}
      <p>
        Are you sure you want to delete the assessment <b>"{assessment.title}"</b>?
      </p>
      
      {/* Action buttons */}
      <div className='text-end'>
        <CButton color="danger" onClick={handleDelete} className="me-3">
          Yes, Delete
        </CButton>
        <CButton color="secondary" onClick={onClose}>
          Cancel
        </CButton>
      </div>
    </div>
  );
};

export default AssessmentDeleteConfirm;
