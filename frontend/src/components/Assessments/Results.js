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
import { cilPrint, cilDescription } from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import axiosInstance from "../../utils/axiosInstance";
import DataTable from "react-data-table-component";

const TpoStudentResult = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState("");
  const [results, setResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axiosInstance
      .get("/api/students/tpo-assessment-results/")
      .then((res) => {
        setAssessments(res.data);
        if (res.data.length > 0) {
          const latest = res.data[0]; // assuming the latest is first; adjust if needed
          setSelectedAssessmentId(latest.assessment_id);
          fetchAssessmentResults(latest.assessment_id);
        }
      })
      .catch((err) => {
        console.error("Error fetching assessments", err);
      });
  }, []);
  
  

  const fetchAssessmentResults = (assessmentId) => {
    setLoading(true);
    axiosInstance
      .get(`/api/students/tpo-assessment-results/assessment/${assessmentId}/`)
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : [];
        setResults(data);
        setFilteredResults(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching results", err);
        setResults([]);
        setFilteredResults([]);
        setLoading(false);
      });
  };
  console.log(results);
  
  

  const handleSelectChange = (e) => {
    const id = e.target.value;
    setSelectedAssessmentId(id);
    if (id) fetchAssessmentResults(id);
    else {
      setResults([]);
      setFilteredResults([]);
    }
  };

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = results.filter((res) =>
      res.student_name?.toLowerCase().includes(lowerSearch) ||
      res.student_email?.toLowerCase().includes(lowerSearch)
    );
    setFilteredResults(filtered);
  }, [search, results]);

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(csvData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Assessment Results");
    XLSX.writeFile(workbook, "assessment_results.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Assessment Results", 14, 10);
    const tableColumn = ["#", "Student Name", "Email", "Score", "Percentage"];
    const tableRows = filteredResults.map((r, i) => [
      i + 1,
      r.student_name || "-",
      r.student_email || "-",
      r.score || "-",
      `${r.percentage || 0}%`,
    ]);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });
    doc.save("assessment_results.pdf");
  };

  const printTable = () => {
    const printContent = document.getElementById("printable-area").innerHTML;
    const win = window.open();
    win.document.write(<html><head><title>Print</title></head><body>${printContent}</body></html>);
    win.document.close();
    win.print();
  };

  const csvHeaders = [
    { label: "Student Name", key: "student_name" },
    { label: "Email", key: "student_email" },
    { label: "Score", key: "score" },
    { label: "Percentage", key: "percentage" },
  ];

  const csvData = filteredResults.map((r) => ({
    student_name: r.student_name || "-",
    student_email: r.student_email || "-",
    score: r.score || "-",
    percentage: r.percentage || "-",
  }));

  const columns = [
    {
      name: "#",
      selector: (_, index) => index + 1,
      width: "60px",
    },
    {
      name: "Reg No",
      selector: (row) => row.regnumber,
      sortable: true,
    },
    {
      name: "Student Name",
      selector: (row) => row.student_name,
      sortable: true,
    },
    
    {
      name: "Email",
      selector: (row) => row.student_email,
      sortable: true,
    },
    {
      name: "Score",
      selector: (row) => row.score,
      sortable: true,
    },
    {
      name: "Percentage",
      selector: (row) => `${row.percentage}%`,
      sortable: true,
    },
  ];
  return (
    <CContainer fluid className="p-4 bg-light">
      <h2 className="mb-4">Assessment Results</h2>

      <CRow className="mb-3">
        <CCol md={6}>
          <select
            value={selectedAssessmentId}
            onChange={handleSelectChange}
            className="form-select"
          >
            <option value="">-- Select Assessment --</option>
            {assessments.map((assessment) => (
              <option key={assessment.assessment_id} value={assessment.assessment_id}>
                {assessment.assessment_title}
              </option>
            ))}
          </select>
        </CCol>

        {results.length > 0 && (
          <CCol md={6} className="d-flex justify-content-end gap-2 flex-wrap">
            <CSVLink data={csvData} headers={csvHeaders} filename="assessment_results.csv" className="btn btn-success">
              CSV
            </CSVLink>
            <CButton color="info" onClick={exportToExcel}>Excel</CButton>
            <CButton color="danger" onClick={exportPDF}>
              <CIcon icon={cilDescription} className="me-1" /> PDF
            </CButton>
            <CButton color="secondary" onClick={printTable}>
              <CIcon icon={cilPrint} className="me-1" /> Print
            </CButton>
          </CCol>
        )}
      </CRow>
      {results.length > 0 && (
        <CRow className="mb-3">
          <CCol md={4} className="ms-auto">
            <CFormInput
              type="text"
              placeholder="Search by Name or Email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </CCol>
        </CRow>
      )}

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <div id="printable-area">
          <DataTable
            columns={columns}
            data={filteredResults}
            pagination
            responsive
            striped
            highlightOnHover
            persistTableHead
          />
        </div>
      )}

      {!loading && selectedAssessmentId && results.length === 0 && (
        <p className="text-gray-500 mt-4">No results found for this assessment.</p>
      )}
    </CContainer>
  );
};

export default TpoStudentResult;