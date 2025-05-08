import React, { useEffect, useState } from "react";
import {
  CContainer,
  CRow,
  CCol,
  CButton,
  CFormInput,
  CSpinner,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilPrint,
  cilDescription,
} from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import DataTable from "react-data-table-component";
import axiosInstance from "../../utils/axiosInstance";
import { Link } from "react-router-dom";

const ApplicantList = () => {
  const [applicants, setApplicants] = useState([]);
  const [filteredApplicants, setFilteredApplicants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    axiosInstance
      .get("/api/companies/companies/applicants/")
      .then((res) => {
        setApplicants(res.data);
        setFilteredApplicants(res.data);
      })
      .catch((err) => console.error("Error fetching applicants:", err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = applicants.filter((a) =>
      `${a.first_name} ${a.last_name}`.toLowerCase().includes(lowerSearch) ||
      a.email.toLowerCase().includes(lowerSearch) ||
      a.phone_number.toLowerCase().includes(lowerSearch) ||
      (a.internship_name || "").toLowerCase().includes(lowerSearch)
    );
    setFilteredApplicants(filtered);
  }, [search, applicants]);

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredApplicants);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Applicants");
    XLSX.writeFile(workbook, "applicants.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Internship Applicants", 14, 10);
    autoTable(doc, {
      head: [["#", "Name", "Email", "Phone", "Internship", "Applied On"]],
      body: filteredApplicants.map((a, index) => [
        index + 1,
        `${a.first_name} ${a.last_name}`,
        a.email,
        a.phone_number,
        a.internship_name || "N/A",
        a.applied_on ? new Date(a.applied_on).toLocaleDateString() : "N/A",
      ]),
      startY: 20,
    });
    doc.save("applicants.pdf");
  };

  const printTable = () => {
    const html = `
      <html>
        <head><title>Print</title></head>
        <body>
          <h3>Internship Applicants</h3>
          <table border="1" cellpadding="5" cellspacing="0">
            <thead>
              <tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Internship</th><th>Applied On</th></tr>
            </thead>
            <tbody>
              ${filteredApplicants
                .map(
                  (a, i) => `<tr>
                    <td>${i + 1}</td>
                    <td>${a.first_name} ${a.last_name}</td>
                    <td>${a.email}</td>
                    <td>${a.phone_number}</td>
                    <td>${a.internship_name || "N/A"}</td>
                    <td>${a.applied_on ? new Date(a.applied_on).toLocaleDateString() : "N/A"}</td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </body>
      </html>`;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  const columns = [
    {
      name: "#",
      selector: (_, index) => index + 1,
      width: "60px",
    },
    {
      name: "Applicant Name",
      selector: (row) => `${row.first_name} ${row.last_name}`,
      cell: (row) => (
        <Link to={`/dashboard/applicant-details/${row.id}`}>
          {row.first_name} {row.last_name}
        </Link>
      ),
      sortable: true,
    },
    {
      name: "Email",
      selector: (row) => row.email,
      sortable: true,
    },
    {
      name: "Phone",
      selector: (row) => row.phone_number,
    },
    {
      name: "Internship Title",
      selector: (row) => row.internship_name || "N/A",
    },
    {
      name: "Resume",
      cell: (row) =>
        row.resume ? (
          <a
            href={`http://localhost:8000${row.resume}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-primary"
          >
            View
          </a>
        ) : (
          "No Resume"
        ),
    },
    {
      name: "Applied On",
      selector: (row) =>
        row.applied_on ? new Date(row.applied_on).toLocaleDateString() : "N/A",
    },
  ];

  const csvHeaders = [
    { label: "Name", key: "full_name" },
    { label: "Email", key: "email" },
    { label: "Phone", key: "phone_number" },
    { label: "Internship", key: "internship_name" },
    { label: "Applied On", key: "applied_on" },
  ];

  const csvData = filteredApplicants.map((a) => ({
    full_name: `${a.first_name} ${a.last_name}`,
    email: a.email,
    phone_number: a.phone_number,
    internship_name: a.internship_name || "N/A",
    applied_on: a.applied_on || "N/A",
  }));

  return (
    <CContainer fluid className="bg-light p-4">
      <CRow className="mb-3 align-items-center justify-content-between">
        <CCol md={6} className="d-flex gap-2 flex-wrap align-items-center">
          <CSVLink
            data={csvData}
            headers={csvHeaders}
            filename={"applicants.csv"}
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
        <CCol md={6} className="d-flex justify-content-end">
          <CFormInput
            type="text"
            placeholder="Search applicants..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </CCol>
      </CRow>

      {loading ? (
        <div className="text-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredApplicants}
          pagination
          highlightOnHover
          striped
          responsive
        />
      )}
    </CContainer>
  );
};

export default ApplicantList;
