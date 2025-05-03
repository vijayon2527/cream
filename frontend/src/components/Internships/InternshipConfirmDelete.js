import React from 'react';
import { CButton } from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../utils/axiosInstance';
const InternshipDeleteConfirm = ({ internship, onClose, removeInternship }) => {
  // Function to show notifications
  const notify = (msg) => toast(msg);

  // Handle delete action
  const handleDelete = async () => {
    try {
      // Send delete request to API
      await axiosInstance.delete(`api/companies/companies/internships/${internship.id}/`);
      notify("Internship deleted successfully!");

      // Call the function passed from parent to update the internship list
      removeInternship(internship.id); // Remove the internship from the list

      // Close the modal
      onClose();
    } catch (err) {
      console.error("Error deleting internship:", err);
      notify("Failed to delete internship.");
    } finally {
      console.log('Delete action completed');
    }
  };

  return (
    <div>
      {/* Confirmation message */}
      <p>
        Are you sure you want to delete the internship titled <b>"{internship.title}"</b>?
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

export default InternshipDeleteConfirm;
