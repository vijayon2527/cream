// import React from 'react';
// import { CButton } from '@coreui/react';
// import { toast } from 'react-toastify';
// import axiosInstance from '../../utils/axiosInstance';

// const ConfirmDeleteQuestion = ({ course, onClose, removeCourse }) => {
//   // Function to show notifications
//   const notify = (msg) => toast(msg);

//   // Handle delete action
//   const handleDelete = async () => {
//     try {
//       // Send delete request to API
//       await axiosInstance.delete(`api/assessmets/questions/${assessment.id}/`);
//       notify("Course deleted successfully!");

//       // Call the function passed from parent to update the course list
//       removeCourse(course.id); // Remove the course from the list

//       // Close the modal
//       onClose();
//     } catch (err) {
//       console.error("Error deleting course:", err);
//       notify("Failed to delete course.");
//     } finally {
//       console.log('Delete action completed');
//     }
//   };

//   return (
//     <div>
//       {/* Confirmation message */}
//       <p>
//         Are you sure you want to delete the course <b>"{question.content}"</b>?
//       </p>
      
//       {/* Action buttons */}
//       <div className='text-end'>
//         <CButton color="danger" onClick={handleDelete} className="me-3">
//           Yes, Delete
//         </CButton>
//         <CButton color="secondary" onClick={onClose}>
//           Cancel
//         </CButton>
//       </div>
//     </div>
//   );
// };

// export default ConfirmDeleteQuestion;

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

