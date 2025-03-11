import React, { useEffect, useState } from "react";
import $ from "jquery";
import "datatables.net";
import "datatables.net-dt/css/dataTables.dataTables.css";
import { CContainer, CTooltip, CSpinner, CButton } from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
import CreateCompany from "./CreateCompany";
import CompanyUpdate from "./CompanyUpdate";
import CompanyDeleteConfirm from "./CompanyDeleteConfirm";
import Modal from "../../common/AGPModal";
import axiosInstance from "../../../utils/axiosInstance";

const CompanyList = () => {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch companies from API
  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/companies/");
        setCompanies(response.data);
      } catch (error) {
        console.error("Error fetching companies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  // Initialize DataTable after data loads
  useEffect(() => {
    if (companies.length > 0) {
      const table = $("#companyTable").DataTable();
      return () => {
        table.destroy();
      };
    }
  }, [companies]);

  // Handlers for CRUD actions
  const handleCompanyCreated = (newCompany) => {
    setCompanies((prev) => [newCompany, ...prev]);
  };

  const handleCompanyUpdated = (updatedCompany) => {
    setCompanies((prev) =>
      prev.map((company) =>
        company.id === updatedCompany.id ? updatedCompany : company
      )
    );
  };

  const handleCompanyDeleted = (companyId) => {
    setCompanies((prev) => prev.filter((company) => company.id !== companyId));
  };

  const openModal = (action, company = null) => {
    setModalAction(action);
    setSelectedCompany(company);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedCompany(null);
  };

  return (
    <CContainer fluid className="p-3 bg-light">
      <CTooltip content="Add a Company" placement="top">
        <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
          <CIcon icon={cilUserPlus} />
        </CButton>
      </CTooltip>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <table id="companyTable" className="display">
          <thead>
            <tr>
              <th>#</th>
              <th>Company Name</th>
              <th>Company ID</th>
              <th>Type</th>
              <th>Business</th>
              <th>City</th>
              <th>State</th>
              <th>Recruiter</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company, index) => (
              <tr key={company.id}>
                <td>{index + 1}</td>
                <td>{company.company}</td>
                <td>{company.companyid}</td>
                <td>{company.company_type}</td>
                <td>{company.business}</td>
                <td>{company.city}</td>
                <td>{company.state}</td>
                <td>{company.recruiter}</td>
                <td>
                  <CIcon
                    icon={cilPen}
                    onClick={() => openModal("update", company)}
                    className="text-primary cursor-pointer me-2"
                    title="Update"
                  />
                  <CIcon
                    icon={cilTrash}
                    onClick={() => openModal("delete", company)}
                    className="text-danger cursor-pointer"
                    title="Delete"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* CRUD Modals */}
      <Modal
        isOpen={!!modalAction}
        onClose={closeModal}
        title={
          {
            create: "Create Company",
            update: "Update Company",
            delete: "Delete Company",
          }[modalAction]
        }
        size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
      >
        {modalAction === "create" && (
          <CreateCompany
            onCompanyCreated={handleCompanyCreated}
            onClose={closeModal}
            companies={companies}
          />
        )}
        {modalAction === "update" && (
          <CompanyUpdate
            companyId={selectedCompany?.id}
            onClose={closeModal}
            onCompanyUpdated={handleCompanyUpdated}
            companies={companies}
          />
        )}
        {modalAction === "delete" && (
          <CompanyDeleteConfirm
            company={selectedCompany}
            onClose={closeModal}
            removeCompany={handleCompanyDeleted}
          />
        )}
      </Modal>
    </CContainer>
  );
};

export default CompanyList;
