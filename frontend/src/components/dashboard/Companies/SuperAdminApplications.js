import React, { useEffect, useState } from "react";
import {
  CContainer,
  CButton,
  CFormInput,
  CRow,
  CCol,
  CSpinner,
  CTooltip,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilPrint } from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import axiosInstance from "../../../utils/axiosInstance";
import { toast } from "react-toastify";
import DataTable from "react-data-table-component";

const AdminApplicantList = () => {
  const [applicants, setApplicants] = useState([]);
  const [filteredApplicants, setFilteredApplicants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchApplicants = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("api/companies/companies/applicants/");
        setApplicants(response.data);
        setFilteredApplicants(response.data);
      } catch (error) {
        console.error("Error fetching applicants:", error);
        toast.error("Failed to fetch applicants.");
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
  }, []);

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = applicants.filter((item) =>
      item.first_name?.toLowerCase().includes(lowerSearch) ||
      item.last_name?.toLowerCase().includes(lowerSearch) ||
      item.email?.toLowerCase().includes(lowerSearch) ||
      item.internship_name?.toLowerCase().includes(lowerSearch)
    );
    setFilteredApplicants(filtered);
  }, [search, applicants]);

  // 👉 Added numbering column here
  const columns = [
    {
      name: "#",
      selector: (row, index) => index + 1,
      sortable: false,
      width: "60px",
    },
    { name: "First Name", selector: (row) => row.first_name, sortable: true },
    { name: "Last Name", selector: (row) => row.last_name, sortable: true },
    { name: "Email", selector: (row) => row.email, sortable: true },
    { name: "Phone", selector: (row) => row.phone_number, sortable: true },
    { name: "Internship", selector: (row) => row.internship_name, sortable: true },
    {
      name: "Applied On",
      selector: (row) => new Date(row.applied_on).toLocaleString(),
      sortable: true,
    },
    {
      name: "Resume",
      cell: (row) =>
        row.resume ? (
          <a href={row.resume} target="_blank" rel="noopener noreferrer">
            View
          </a>
        ) : (
          "N/A"
        ),
    },
  ];

  // Export to Excel
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredApplicants);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Applicants");
    XLSX.writeFile(workbook, "applicants_list.xlsx");
  };

  // Export to PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Applicant List", 14, 10);
    const tableColumn = ["#", "First Name", "Last Name", "Email", "Phone", "Internship", "Applied On"];
    
    const tableRows = filteredApplicants.map((a, index) => [
      index + 1,
      a.first_name,
      a.last_name,
      a.email,
      a.phone_number,
      a.internship_name,
      new Date(a.applied_on).toLocaleString(),
    ]);

    autoTable(doc, { head: [tableColumn], body: tableRows, startY: 20 });
    doc.save("applicants.pdf");
  };

  // Print Table
  const printTable = () => {
    const printableContent = document.getElementById("printable-area").innerHTML;
    const win = window.open("", "", "width=900,height=700");
    win.document.write(`<html><head><title>Print</title></head><body>${printableContent}</body></html>`);
    win.document.close();
    win.print();
  };

  const csvHeaders = [
    { label: "#", key: "index" },
    { label: "First Name", key: "first_name" },
    { label: "Last Name", key: "last_name" },
    { label: "Email", key: "email" },
    { label: "Phone", key: "phone_number" },
    { label: "Internship", key: "internship_name" },
    { label: "Applied On", key: "applied_on" },
    { label: "Resume", key: "resume" },
  ];

  return (
    <CContainer className="my-4">
      <h4 className="mb-3">SuperAdmin Applicant List</h4>

      <CRow className="mb-3">
        <CCol className="d-flex gap-2">
          <CSVLink data={filteredApplicants} headers={csvHeaders} filename={"applicants_list.csv"}>
            <CButton color="info">Export CSV</CButton>
          </CSVLink>
          <CButton color="success" onClick={exportToExcel}>Export Excel</CButton>
          <CButton color="danger" onClick={exportPDF}>Export PDF</CButton>
          <CTooltip content="Print Table">
            <CButton color="dark" onClick={printTable}>
              <CIcon icon={cilPrint} />
            </CButton>
          </CTooltip>
        </CCol>
        <CCol md={4}>
          <CFormInput
            type="text"
            placeholder="Search by name, email, or internship..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </CCol>
      </CRow>

      {loading ? (
        <CSpinner color="primary" />
      ) : (
        <div id="printable-area">
          <DataTable
            columns={columns}
            data={filteredApplicants}
            pagination
            highlightOnHover
            striped
            responsive
            noDataComponent="No applicants found"
          />
        </div>
      )}
    </CContainer>
  );
};

export default AdminApplicantList;
