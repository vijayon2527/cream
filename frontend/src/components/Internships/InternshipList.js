import React, { useEffect, useState } from "react";
import {
  CContainer,
  CTooltip,
  CSpinner,
  CButton,
  CFormInput,
  CRow,
  CCol,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash, cilPrint, cilDescription } from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import InternshipUpdate from "./InternshipUpdate";  // Modify this component
import DataTable from "react-data-table-component";
import Modal from "../common/AGPModal";
import axiosInstance from "../../utils/axiosInstance";
import InternshipCreate from "./InternshipCreate";
import InternshipDeleteConfirm from "./InternshipConfirmDelete";


const InternshipList = () => {
  const [internships, setInternships] = useState([]);
  const [filteredInternships, setFilteredInternships] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInternships = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/companies/companies/internships/");  // Update API URL for internships
        console.log(response.data);
        setInternships(response.data);
        setFilteredInternships(response.data);
      } catch (error) {
        console.error("Error fetching internships:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInternships();
  }, []);

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = internships.filter((internship) =>
      (internship.title?.toLowerCase()?.includes(lowerSearch) ||
       (internship.company || "").toString().toLowerCase().includes(lowerSearch))
    );
    setFilteredInternships(filtered);
  }, [search, internships]);
  
  const handleInternshipCreated = (newInternship) => {
    const updated = [newInternship, ...internships];
    setInternships(updated);
    setFilteredInternships(updated);
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredInternships);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Internships");
    XLSX.writeFile(workbook, "internship_list.xlsx");
  };

  const handleInternshipUpdated = (updatedInternship) => {
    const updated = internships.map((internship) =>
      internship.id === updatedInternship.id ? updatedInternship : internship
    );
    setInternships(updated);
    setFilteredInternships(updated);
  };

  const handleInternshipDeleted = (internshipId) => {
    const updated = internships.filter((internship) => internship.id !== internshipId);
    setInternships(updated);
    setFilteredInternships(updated);
  };

  const openModal = (action, internship = null) => {
    setModalAction(action);
    setSelectedInternship(internship);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedInternship(null);
  };

  const columns = [
    {
      name: "#",
      selector: (_, index) => index + 1,
      width: "60px",
    },
    {
      name: "Title",
      selector: (row) => row.job_title,
      sortable: true,
      wrap: true,
      style: {
        minWidth: "200px",
        whiteSpace: "normal",
        wordBreak: "break-word",
      },
    },
    {
      name: "Company",
      selector: (row) => row.company_detail.company,
      sortable: true,
    },
    {
      name: "Location",
      selector: (row) => row.job_location,
      sortable: true,
    },
    {
      name: "Qualification",
      selector: (row) => row.qualification,
      sortable: true,
    },
    {
      name: "Salary",
      selector: (row) => row.salary,
      sortable: true,
    },
    {
      name: "Applicant Count",
      selector: (row) => row.applicant_count,
      sortable: true,
    },
    {
      name: "No Of Positions",
      selector: (row) => row.positions,
      sortable: true,
    },
    {
      name: "Last Date",
      selector: (row) => row.last_date,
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
    doc.text("Internship List", 14, 10);

    const tableColumn = ["#", "Title", "Company", "Location", "Duration", "Stipend"];
    const tableRows = filteredInternships.map((internship, i) => [
      i + 1,
      internship.title,
      internship.company,
      internship.location,
      internship.duration,
      internship.stipend,
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });

    doc.save("internships.pdf");
  };

  const printTable = () => {
    const printContent = document.getElementById("printable-area").innerHTML;
    const win = window.open();
    win.document.write(`<html><head><title>Print</title></head><body>${printContent}</body></html>`);
    win.document.close();
    win.print();
  };

  const csvHeaders = [
    { label: "Title", key: "title" },
    { label: "Company", key: "company" },
    { label: "Location", key: "location" },
    { label: "Duration", key: "duration" },
    { label: "Stipend", key: "stipend" },
  ];

  return (
    <CContainer fluid className="p-3 bg-light">
      <CRow className="mb-3 align-items-center justify-content-between">
        <CCol md={6} className="d-flex gap-2 flex-wrap align-items-center">
          <CSVLink
            data={filteredInternships}
            headers={csvHeaders}
            filename={"internships.csv"}
            className="btn btn-success"
          >
            CSV
          </CSVLink>
          <CButton color="info" onClick={exportToExcel}>
            Excel
          </CButton>
          <CButton color="danger" onClick={exportPDF}>
            <CIcon icon={cilDescription} className="me-1" />
            PDF
          </CButton>
          <CButton color="secondary" onClick={printTable}>
            <CIcon icon={cilPrint} className="me-1" />
            Print
          </CButton>
        </CCol>
        <CCol md={6} className="d-flex justify-content-end align-items-center gap-2">
          <CFormInput
            type="text"
            placeholder="Search by Title or Company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <CTooltip content="Add an Internship" placement="top">
            <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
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
        <div id="printable-area">
          <DataTable
            columns={columns}
            data={filteredInternships}
            pagination
            responsive
            striped
            highlightOnHover
            persistTableHead
          />
        </div>
      )}

      <Modal
        isOpen={!!modalAction}
        onClose={closeModal}
        title={{
          create: "Create Internship",
          update: "Update Internship",
          delete: "Delete Internship",
        }[modalAction]}
        size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
      >
        {modalAction === "create" && (
          <InternshipCreate
            onInternshipCreated={handleInternshipCreated}
            onClose={closeModal}
            internships={internships}
          />
        )}
        {modalAction === "update" && (
          <InternshipUpdate
            internshipId={selectedInternship?.id}
            onClose={closeModal}
            onInternshipUpdated={handleInternshipUpdated}
            internships={internships}
          />
        )}
        {modalAction === "delete" && (
          <InternshipDeleteConfirm
            internship={selectedInternship}
            onClose={closeModal}
            removeInternship={handleInternshipDeleted}
          />
        )}
      </Modal>
    </CContainer>
  );
};

export default InternshipList;
