// import React, { useEffect, useState } from "react";
// import $ from "jquery";
// import "datatables.net";
// import "datatables.net-dt/css/dataTables.dataTables.css";
// import { CContainer, CSpinner, CAlert } from "@coreui/react";
// import axiosInstance from "../../../utils/axiosInstance";

// const StudentsList = () => {
//   const [students, setStudents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     const fetchStudents = async () => {
//       try {
//         const response = await axiosInstance.get("/api/students/students-list/");
//         setStudents(Array.isArray(response.data) ? response.data : []);
//       } catch (err) {
//         setError("Error fetching students.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchStudents();
//   }, []);

//   useEffect(() => {
//     if (students.length > 0) {
//       const table = $("#studentsTable").DataTable({ destroy: true, retrieve: true });
//       return () => table.destroy();
//     }
//   }, [students]);

//   if (loading) return <CSpinner color="primary" />;

//   return (
//     <CContainer fluid className="p-3 bg-light">
//       <h4 className="mb-3">Students List</h4>

//       {error ? (
//         <CAlert color="danger">{error}</CAlert>
//       ) : (
//         <table id="studentsTable" className="display">
//           <thead>
//             <tr>
//               <th>#</th>
//               <th>Reg Number</th>
//               <th>Name</th>
//               <th>College ID</th>
//               <th>Course ID</th>
//               <th>Email</th>
//               <th>Gender</th>
//               <th>Mobile</th>
//             </tr>
//           </thead>
//           <tbody>
//             {students.length > 0 ? (
//               students.map((student, index) => (
//                 <tr key={student.id}>
//                   <td>{index + 1}</td>
//                   <td>{student.regnumber || "-"}</td>
//                   <td>{student.first_name} {student.last_name}</td>
//                   <td>{student.collegeid || "-"}</td>
//                   <td>{student.courseid || "-"}</td>
//                   <td>{student.email || "-"}</td>
//                   <td>{student.gender}</td>
//                   <td>{student.mobile || "-"}</td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan="5" className="text-center">No students found.</td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       )}
//     </CContainer>
//   );
// };

// export default StudentsList;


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
import {
  cilPrint,
  cilDescription,
} from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import axiosInstance from "../../../utils/axiosInstance";
import DataTable from "react-data-table-component";

const StudentsList = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/students/students-list/");
        setStudents(response.data);
        setFilteredStudents(response.data);
      } catch (error) {
        console.error("Error fetching students:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = students.filter((student) => {
      const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
      return (
        student.regnumber?.toLowerCase().includes(lowerSearch) ||
        fullName.includes(lowerSearch) ||
        student.email?.toLowerCase().includes(lowerSearch)
      );
    });
    setFilteredStudents(filtered);
  }, [search, students]);

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(csvData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    XLSX.writeFile(workbook, "students.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Students List", 14, 10);
    const tableColumn = ["#", "Reg Number", "Name", "College ID", "Course ID", "Email", "Gender", "Mobile"];
    const tableRows = filteredStudents.map((s, i) => [
      i + 1,
      s.regnumber || "-",
      `${s.first_name} ${s.last_name}`,
      s.collegeid || "-",
      s.courseid || "-",
      s.email || "-",
      s.gender || "-",
      s.mobile || "-",
    ]);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });
    doc.save("students.pdf");
  };

  const printTable = () => {
    const printContent = document.getElementById("printable-area").innerHTML;
    const win = window.open();
    win.document.write(`<html><head><title>Print</title></head><body>${printContent}</body></html>`);
    win.document.close();
    win.print();
  };

  const csvHeaders = [
    { label: "Reg Number", key: "regnumber" },
    { label: "Name", key: "fullName" },
    { label: "College ID", key: "collegeid" },
    { label: "Course ID", key: "courseid" },
    { label: "Email", key: "email" },
    { label: "Gender", key: "gender" },
    { label: "Mobile", key: "mobile" },
  ];

  const csvData = filteredStudents.map((s) => ({
    regnumber: s.regnumber || "-",
    fullName: `${s.first_name} ${s.last_name}`,
    collegeid: s.collegeid || "-",
    courseid: s.courseid || "-",
    email: s.email || "-",
    gender: s.gender || "-",
    mobile: s.mobile || "-",
  }));

  const columns = [
    {
      name: "#",
      selector: (_, index) => index + 1,
      width: "60px",
    },
    {
      name: "Reg Number",
      selector: (row) => row.regnumber,
      sortable: true,
    },
    {
      name: "Name",
      selector: (row) => `${row.first_name} ${row.last_name}`,
      sortable: true,
    },
    {
      name: "College ID",
      selector: (row) => row.collegeid,
      sortable: true,
    },
    {
      name: "Course ID",
      selector: (row) => row.courseid,
      sortable: true,
    },
    {
      name: "Email",
      selector: (row) => row.email,
      sortable: true,
    },
    {
      name: "Gender",
      selector: (row) => row.gender,
    },
    {
      name: "Mobile",
      selector: (row) => row.mobile,
    },
  ];

  return (
    <CContainer fluid className="p-3 bg-light">
      <CRow className="mb-3 align-items-center justify-content-between">
        <CCol md={6} className="d-flex gap-2 flex-wrap align-items-center">
          <CSVLink
            data={csvData}
            headers={csvHeaders}
            filename="students.csv"
            className="btn btn-success"
          >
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
        <CCol md={6} className="d-flex justify-content-end align-items-center">
          <CFormInput
            type="text"
            placeholder="Search by Name, Reg Number or Email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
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
            data={filteredStudents}
            pagination
            responsive
            striped
            highlightOnHover
            persistTableHead
          />
        </div>
      )}
    </CContainer>
  );
};

export default StudentsList;
