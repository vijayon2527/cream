import React, { useEffect, useState } from "react";
import {
  CContainer,
  CTooltip,
  CSpinner,
  CButton,
  CCol,
  CRow,
  CFormInput,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilUserPlus,
  cilPen,
  cilTrash,
  cilPrint,
  cilDescription,
} from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import DataTable from "react-data-table-component";
import CreateCompany from "./CreateCompany";
import CompanyUpdate from "./CompanyUpdate";
import CompanyDeleteConfirm from "./CompanyDeleteConfirm";
import Modal from "../../common/AGPModal";
import axiosInstance from "../../../utils/axiosInstance";
import { useNavigate } from "react-router-dom"; // ✅ added
import { Link } from "react-router-dom";

const CompanyList = () => {
  const [companies, setCompanies] = useState([]);
  const [modalAction, setModalAction] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filterText, setFilterText] = useState("");

  const navigate = useNavigate(); // ✅ used to redirect

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/companies/");
        const sortedCompany = response.data.sort((a, b) => b.id - a.id);
        setCompanies(response.data);
      } catch (error) {
        console.error("Error fetching companies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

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

  const filteredCompanies = companies.filter((company) =>
    company.company.toLowerCase().includes(filterText.toLowerCase()) ||
    company.companyid.toLowerCase().includes(filterText.toLowerCase())
  );

    const columns = [
      {
        name: "#",
        selector: (row, index) => index + 1,
        width: "60px",
      },
      {
        name: "Logo",
        selector: (row) => (
          <Link to={`/dashboard/company-details/${row.id}`}>
            <img
              src={row.logo}
              alt={`${row.company} logo`}
              style={{
                width: "40px",
                height: "40px",
                objectFit: "cover",
                borderRadius: "4px",
              }}
            />
          </Link>
        ),
        width: "70px",
        center: true,
      },
      {
        name: "Company Name",
        selector: (row) => (
          <button
            className="btn btn-link text-decoration-none"
            onClick={() => navigate(`/dashboard/company-details/${row.id}`)}
          >
            {row.company}
          </button>
        ),
        sortable: true,
      },
      
     
      {
        name: "Company ID",
        selector: (row) => row.companyid,
        sortable: true,
      },
      {
        name: "Type",
        selector: (row) => row.company_type,
        sortable: true,
      },
      {
        name: "City",
        selector: (row) => row.city,
        sortable: true,
      },
      {
        name: "State",
        selector: (row) => row.state,
        sortable: true,
      },
      {
        name: "Recruiter",
        selector: (row) => row.recruiter,
        sortable: true,
      },
      {
        name: "Actions",
        cell: (row) => (
          <>
            <CIcon
              icon={cilPen}
              onClick={() => openModal("update", row)}
              className="text-primary cursor-pointer me-2"
              title="Update"
            />
            <CIcon
              icon={cilTrash}
              onClick={() => openModal("delete", row)}
              className="text-danger cursor-pointer"
              title="Delete"
            />
          </>
        ),
        ignoreRowClick: true,
        allowOverflow: true,
        button: true,
      },
    ];

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Company List", 14, 10);
    const tableColumn = [
      "#",
      "Company",
      "Company ID",
      "Type",
      "Business",
      "City",
      "State",
      "Recruiter",
    ];
    const tableRows = filteredCompanies.map((row, index) => [
      index + 1,
      row.company,
      row.companyid,
      row.company_type,
      row.business,
      row.city,
      row.state,
      row.recruiter,
    ]);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });
    doc.save("company_list.pdf");
  };

  const exportToExcel = () => {
    const data = filteredCompanies.map((row, index) => ({
      "#": index + 1,
      Company: row.company,
      "Company ID": row.companyid,
      Type: row.company_type,
      Business: row.business,
      City: row.city,
      State: row.state,
      Recruiter: row.recruiter,
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Companies");
    XLSX.writeFile(workbook, "company_list.xlsx");
  };

  const printTable = () => {
    const html = `
      <html>
        <head><title>Company List</title></head>
        <body>
          <h3>Company List</h3>
          <table border="1" cellpadding="5" cellspacing="0">
            <thead>
              <tr>
                <th>#</th>
                <th>Company</th>
                <th>Company ID</th>
                <th>Type</th>
                <th>Business</th>
                <th>City</th>
                <th>State</th>
                <th>Recruiter</th>
              </tr>
            </thead>
            <tbody>
              ${filteredCompanies
                .map(
                  (row, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${row.company}</td>
                  <td>${row.companyid}</td>
                  <td>${row.company_type}</td>
                  <td>${row.business}</td>
                  <td>${row.city}</td>
                  <td>${row.state}</td>
                  <td>${row.recruiter}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </body>
      </html>
    `;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <CContainer fluid className="p-3 bg-light">
      <CRow className="mb-3 align-items-center justify-content-between">
        <CCol md={6}>
          <div className="d-flex gap-2">
            <CButton color="info" onClick={exportPDF}>
              <CIcon icon={cilDescription} className="me-2" />
              PDF
            </CButton>
            <CButton color="success" onClick={exportToExcel}>
              Excel
            </CButton>
            <CButton color="dark">
              <CSVLink
                data={filteredCompanies}
                filename="company_list.csv"
                className="text-white text-decoration-none"
              >
                CSV
              </CSVLink>
            </CButton>
            <CButton color="secondary" onClick={printTable}>
              <CIcon icon={cilPrint} className="me-2" />
              Print
            </CButton>
          </div>
        </CCol>
        <CCol md={6} className="d-flex justify-content-end align-items-center gap-2">
          <CFormInput
            type="text"
            placeholder="Search Company Name or ID"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
          <CTooltip content="Add a Company" placement="top">
            <CButton color="primary" onClick={() => openModal("create")}>
              <CIcon icon={cilUserPlus} />
            </CButton>
          </CTooltip>
        </CCol>
      </CRow>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredCompanies}
          pagination
          highlightOnHover
          striped
          responsive
        />
      )}

      <Modal
        isOpen={!!modalAction}
        onClose={closeModal}
        title={{
          create: "Create Company",
          update: "Update Company",
          delete: "Delete Company",
        }[modalAction]}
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
