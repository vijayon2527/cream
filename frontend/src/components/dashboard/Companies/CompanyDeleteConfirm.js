import React from 'react';
import { CButton } from '@coreui/react';
import { toast } from 'react-toastify';
import axiosInstance from '../../../utils/axiosInstance';

const CompanyDeleteConfirm = ({ company, onClose, removeCompany }) => {
  // Toast notification
  const notify = (msg) => toast(msg);

  // Handle delete
  const handleDelete = async () => {
    try {
      await axiosInstance.delete(`/api/companies/${company.id}/`);
      notify('Company deleted successfully!');

      // Update the company list in parent
      removeCompany(company.id);

      // Close the modal
      onClose();
    } catch (err) {
      console.error('Error deleting company:', err);
      notify('Failed to delete company.');
    } finally {
      console.log('Delete action completed');
    }
  };

  return (
    <div>
      <p>
        Are you sure you want to delete the company <b>"{company.name}"</b>?
      </p>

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

export default CompanyDeleteConfirm;
