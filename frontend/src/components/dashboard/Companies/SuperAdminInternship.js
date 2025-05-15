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
import { cilPrint, cilDescription } from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import axiosInstance from "../../../utils/axiosInstance";
import { toast } from "react-toastify";
import DataTable from "react-data-table-component";

const SuperAdminInternshipList = () => {
  const [internships, setInternships] = useState([]);
  const [filteredInternships, setFilteredInternships] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInternships = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/companies/companies/internships/");
        setInternships(response.data);
        setFilteredInternships(response.data);
      } catch (err) {
        console.error("Error fetching internships:", err);
        toast.error("Failed to fetch internships.");
      } finally {
        setLoading(false);
      }
    };

    fetchInternships();
  }, []);

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = internships.filter((item) =>
      item.job_title?.toLowerCase().includes(lowerSearch) ||
      item.company_detail?.company?.toLowerCase().includes(lowerSearch) ||
      item.job_location?.toLowerCase().includes(lowerSearch)
    );
    setFilteredInternships(filtered);
  }, [search, internships]);

  const columns = [
    {
      name: "#",
      selector: (row, index) => index + 1,
      sortable: false,
      width: "60px",
    },
    { name: "Job Title", selector: (row) => row.job_title, sortable: true, wrap: true },
    { name: "Company", selector: (row) => row.company_detail?.company || "N/A", sortable: true },
    { name: "Location", selector: (row) => row.job_location, sortable: true },
    { name: "Last Date", selector: (row) => row.last_date, sortable: true },
    { name: "Salary", selector: (row) => row.salary, sortable: true },
    { name: "Qualification", selector: (row) => row.qualification, sortable: true },
    { name: "Positions", selector: (row) => row.positions, sortable: true },
  ];

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredInternships);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Internships");
    XLSX.writeFile(workbook, "internship_list.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Internship List", 14, 10);
    const tableColumn = ["#", "Job Title", "Company", "Location", "Last Date", "Salary", "Qualification", "Positions"];
    
    const tableRows = filteredInternships.map((i, index) => [
      index + 1,
      i.job_title,
      i.company_detail?.company || "N/A",
      i.job_location,
      i.last_date,
      i.salary,
      i.qualification,
      i.positions,
    ]);

    autoTable(doc, { head: [tableColumn], body: tableRows, startY: 20 });
    doc.save("internships.pdf");
  };

  const printTable = () => {
    const printableContent = document.getElementById("printable-area").innerHTML;
    const win = window.open("", "", "width=900,height=700");
    win.document.write(`<html><head><title>Print</title></head><body>${printableContent}</body></html>`);
    win.document.close();
    win.print();
  };

  const csvHeaders = [
    { label: "Job Title", key: "job_title" },
    { label: "Company", key: "company_detail.company" },
    { label: "Location", key: "job_location" },
    { label: "Last Date", key: "last_date" },
    { label: "Salary", key: "salary" },
    { label: "Qualification", key: "qualification" },
    { label: "Positions", key: "positions" },
  ];

  return (
    <CContainer className="my-4">
      <h4 className="mb-3"> SuperAdmin Internship List</h4>

      <CRow className="mb-3">
        <CCol className="d-flex gap-2">
          <CSVLink data={filteredInternships} headers={csvHeaders} filename={"internship_list.csv"}>
            <CButton color="info">Export CSV</CButton>
          </CSVLink>
          <CButton color="success" onClick={exportToExcel}>
            Export Excel
          </CButton>
          <CButton color="danger" onClick={exportPDF}>
            Export PDF
          </CButton>
          <CTooltip content="Print Table">
            <CButton color="dark" onClick={printTable}>
              <CIcon icon={cilPrint} />
            </CButton>
          </CTooltip>
        </CCol>
        <CCol md={4}>
          <CFormInput
            type="text"
            placeholder="Search by job title, company, or location..."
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
            data={filteredInternships}
            pagination
            highlightOnHover
            striped
            responsive
            noDataComponent="No internships found"
          />
        </div>
      )}
    </CContainer>
  );
};

export default SuperAdminInternshipList;
