// import React, { useEffect, useState } from 'react';
// import $ from 'jquery';
// import 'datatables.net';
// import 'datatables.net-dt/css/dataTables.dataTables.css';
// import { CContainer, CTooltip, CSpinner, CButton } from '@coreui/react';
// import CIcon from '@coreui/icons-react';
// import { cilUserPlus, cilPen, cilTrash } from '@coreui/icons';
// import axiosInstance from '../../../utils/axiosInstance';

// const CollegeCourses = () => {
//   const [courses, setCourses] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [selectedCourse, setSelectedCourse] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     const fetchCollegeCourses = async () => {
//       try {
//         const response = await axiosInstance.get('/api/instutions/college/courses/');
//         setCourses(response.data.courses);
//       } catch (error) {
//         console.error('Error fetching courses:', error);
//       } finally {
//         setIsLoading(false);
//       }
//     };
//     fetchCollegeCourses();
//   }, []);

//   useEffect(() => {
//     if (courses.length > 0) {
//       $('#collegeCourseTable').DataTable();
//     }
//   }, [courses]);

//   const fetchStudentsByCourse = async (course) => {
//     setSelectedCourse(course);
//     setStudents([]);
//     try {
//       const response = await axiosInstance.get(`/api/students/courses/${course.id}/`);
//       setStudents(response.data.students);
//     } catch (error) {
//       console.error('Error fetching students:', error);
//     }
//   };

//   return (
//     <CContainer fluid className="p-3 bg-light">
//       <h4 className="mb-3">College Courses</h4>
//       {isLoading ? (
//         <CSpinner color="primary" />
//       ) : (
//         <table id="collegeCourseTable" className="display">
//           <thead>
//             <tr>
//               <th>#</th>
//               <th>Course Name</th>
//               <th>Code</th>
//               <th>Highlights</th>
//             </tr>
//           </thead>
//           <tbody>
//             {courses.map((course, index) => (
//               <tr key={course.id} onClick={() => fetchStudentsByCourse(course)} style={{ cursor: 'pointer' }}>
//                 <td>{index + 1}</td>
//                 <td className="text-primary">{course.name || '-'}</td>
//                 <td>{course.code || '-'}</td>
//                 <td>{course.highlights || '-'}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}

//       {selectedCourse && (
//         <div className="mt-4">
//           <h5>Students Enrolled in {selectedCourse.name}</h5>
//           <table className="table table-bordered">
//             <thead>
//               <tr>
//                 <th>#</th>
//                 <th>Reg Number</th>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Mobile</th>
//               </tr>
//             </thead>
//             <tbody>
//               {students.length === 0 ? (
//                 <tr><td colSpan="5" className="text-center">No students enrolled.</td></tr>
//               ) : (
//                 students.map((student, index) => (
//                   <tr key={student.id}>
//                     <td>{index + 1}</td>
//                     <td>{student.regnumber || '-'}</td>
//                     <td>{student.first_name} {student.last_name}</td>
//                     <td>{student.email || '-'}</td>
//                     <td>{student.mobile || '-'}</td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </CContainer>
//   );
// };

// export default CollegeCourses;


import React, { useEffect, useState } from "react";
import {
  CContainer,
  CSpinner,
  CButton,
  CRow,
  CCol,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilDescription,
  cilPrint,
  cilSpreadsheet,
} from "@coreui/icons";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Papa from "papaparse";
import DataTable from "react-data-table-component";
import axiosInstance from "../../../utils/axiosInstance";

const CollegeCourses = () => {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [courseSearch, setCourseSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/college/courses/");
        setCourses(response.data.courses);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  const fetchStudentsByCourse = async (course) => {
    setSelectedCourse(course);
    setStudents([]);
    setStudentSearch(""); // Reset student search
    setLoadingStudents(true);
    try {
      const response = await axiosInstance.get(`/api/students/courses/${course.id}/`);
      setStudents(response.data.students || []);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoadingStudents(false);
    }
  };

  const exportStudentsToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(students);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    XLSX.writeFile(workbook, `${selectedCourse?.name || "students"}_list.xlsx`);
  };

  const exportStudentsToCSV = () => {
    if (students.length === 0) return;

    const csvData = students.map((student, index) => ({
      "#": index + 1,
      "Reg Number": student.regnumber || "-",
      "Name": `${student.first_name || ""} ${student.last_name || ""}`,
      "Email": student.email || "-",
      "Mobile": student.mobile || "-",
    }));

    const blob = new Blob([
      new Uint8Array([0xef, 0xbb, 0xbf]),
      new Blob([Papa.unparse(csvData)], { type: "text/csv;charset=utf-8;" })
    ], { type: "text/csv;charset=utf-8;" });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `${selectedCourse?.name || "students"}_list.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportStudentsToPDF = () => {
    const doc = new jsPDF();
    doc.text(`Students - ${selectedCourse?.name || ""}`, 14, 10);

    const tableRows = students.map((student, index) => [
      index + 1,
      student.regnumber || "-",
      `${student.first_name || ""} ${student.last_name || ""}`,
      student.email || "-",
      student.mobile || "-",
    ]);

    autoTable(doc, {
      head: [["#", "Reg Number", "Name", "Email", "Mobile"]],
      body: tableRows,
      startY: 20,
    });

    doc.save(`${selectedCourse?.name || "students"}.pdf`);
  };

  const printStudents = () => {
    const printWindow = window.open("", "_blank");
    const content = `
      <html>
        <head>
          <title>Print - ${selectedCourse?.name || "Students"}</title>
        </head>
        <body>
          <h2>Students - ${selectedCourse?.name || ""}</h2>
          <table border="1" cellpadding="5" cellspacing="0">
            <thead>
              <tr>
                <th>#</th>
                <th>Reg Number</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
              </tr>
            </thead>
            <tbody>
              ${students.map((s, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${s.regnumber || "-"}</td>
                  <td>${s.first_name || ""} ${s.last_name || ""}</td>
                  <td>${s.email || "-"}</td>
                  <td>${s.mobile || "-"}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  };

  const courseColumns = [
    {
      name: "#",
      selector: (_, index) => index + 1,
      width: "60px",
    },
    {
      name: "Course Name",
      selector: (row) => row.name,
      sortable: true,
    },
    {
      name: "Code",
      selector: (row) => row.code,
    },
    {
      name: "Highlights",
      selector: (row) => row.highlights,
      wrap: true,
    },
  ];

  const studentColumns = [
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
      name: "Email",
      selector: (row) => row.email,
    },
    {
      name: "Mobile",
      selector: (row) => row.mobile,
    },
  ];

  const filteredCourses = courses.filter((course) =>
    course.name.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const filteredStudents = students.filter((student) =>
    `${student.first_name} ${student.last_name}`.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <CContainer fluid className="p-3 bg-light">
      <h4 className="mb-3">College Courses</h4>

      {!loadingCourses && (
        <input
          type="text"
          placeholder="Search Courses..."
          className="form-control form-control-sm mb-3 w-50"
          value={courseSearch}
          onChange={(e) => setCourseSearch(e.target.value)}
        />
      )}

      {loadingCourses ? (
        <CSpinner color="primary" />
      ) : (
        <DataTable
          columns={courseColumns}
          data={filteredCourses}
          striped
          highlightOnHover
          pagination
          pointerOnHover
          onRowClicked={fetchStudentsByCourse}
        />
      )}

      {selectedCourse && (
        <>
          <CRow className="mt-4 mb-2">
            <CCol>
              <h5>Students Enrolled in {selectedCourse.name}</h5>
            </CCol>
            <CCol className="d-flex flex-wrap justify-content-end gap-2">
              <CButton color="info" size="sm" onClick={exportStudentsToExcel}>
                <CIcon icon={cilSpreadsheet} className="me-1" />
                Excel
              </CButton>
              <CButton color="success" size="sm" onClick={exportStudentsToCSV}>
                <CIcon icon={cilDescription} className="me-1" />
                CSV
              </CButton>
              <CButton color="danger" size="sm" onClick={exportStudentsToPDF}>
                <CIcon icon={cilPrint} className="me-1" />
                PDF
              </CButton>
              <CButton color="secondary" size="sm" onClick={printStudents}>
                <CIcon icon={cilPrint} className="me-1" />
                Print
              </CButton>
            </CCol>
          </CRow>

          {!loadingStudents && (
            <input
              type="text"
              placeholder="Search Students..."
              className="form-control form-control-sm mb-3 w-50"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
            />
          )}

          {loadingStudents ? (
            <CSpinner color="secondary" />
          ) : (
            <DataTable
              columns={studentColumns}
              data={filteredStudents}
              striped
              highlightOnHover
              pagination
              noDataComponent="No students enrolled."
            />
          )}
        </>
      )}
    </CContainer>
  );
};

export default CollegeCourses;
