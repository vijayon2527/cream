import React from 'react';
import { CButton } from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../../utils/axiosInstance';
const CollegeDeleteConfirm = ({ college, onClose, removeCollege }) => {
  // Function to show notifications
  const notify = (msg) => toast(msg);

  // Handle delete action
  const handleDelete = async () => {
    try {
      // Send delete request to API
      await axiosInstance.delete(`/api/instutions/colleges/${college.id}/`);
      notify("College deleted successfully!");

      // Call the function passed from parent to update the college list
      removeCollege(college.id); // Remove the college from the list

      // Close the modal
      onClose();
    } catch (err) {
      console.error("Error deleting college:", err);
      notify("Failed to delete college.");
    } finally {
      console.log('Delete action completed');
    }
  };

  return (
    <div>
      {/* Confirmation message */}
      <p>
        Are you sure you want to delete the college <b>"{college.college}"</b>?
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

export default CollegeDeleteConfirm;