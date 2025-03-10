import React from 'react';
import { CButton } from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../../utils/axiosInstance';

const CourseDeleteConfirm = ({ course, onClose, removeCourse }) => {
  // Function to show notifications
  const notify = (msg) => toast(msg);

  // Handle delete action
  const handleDelete = async () => {
    try {
      // Send delete request to API
      await axiosInstance.delete(`api/courses/courses/${course.id}/`);
      notify("Course deleted successfully!");

      // Call the function passed from parent to update the course list
      removeCourse(course.id); // Remove the course from the list

      // Close the modal
      onClose();
    } catch (err) {
      console.error("Error deleting course:", err);
      notify("Failed to delete course.");
    } finally {
      console.log('Delete action completed');
    }
  };

  return (
    <div>
      {/* Confirmation message */}
      <p>
        Are you sure you want to delete the course <b>"{course.name}"</b>?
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

export default CourseDeleteConfirm;
