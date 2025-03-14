import React, { useState } from "react";
import { CButton, CSpinner } from "@coreui/react";
import axiosInstance from "../../../utils/axiosInstance";
const CompanyDeleteConfirm = ({ company, onClose, removeCompany }) => {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!company) return;
    setLoading(true);
    try {
      await axiosInstance.delete(`/api/company/companies/${company.id}/`);
      removeCompany(company.id);
      onClose();
    } catch (error) {
      console.error("Error deleting company:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p>Are you sure you want to delete <strong>{company?.name}</strong>?</p>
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

export default CompanyDeleteConfirm;
