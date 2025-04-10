// import React, { useEffect, useState } from "react";
// import $ from "jquery";
// import "datatables.net";
// import "datatables.net-dt/css/dataTables.dataTables.css";
// import { CContainer, CTooltip, CSpinner, CButton } from "@coreui/react";
// import CIcon from "@coreui/icons-react";
// import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
// import Modal from "../../common/AGPModal";
// import axiosInstance from "../../../utils/axiosInstance";
// import StudentUpdate from "./StudentUpdate";
// import CreateStudent from "./StudentCreate";
// import StudentDeleteConfirm from "./StudentDeleteConfirm";
// const StudentList = () => {
//   const [students, setStudents] = useState([]);
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const [modalAction, setModalAction] = useState(null);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const fetchStudents = async () => {
//       setLoading(true);
//       try {
//         const response = await axiosInstance.get("/api/students/students/");
//         setStudents(response.data);
//       } catch (error) {
//         console.error("Error fetching students:", error);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchStudents();
//   }, []);

//   useEffect(() => {
//     if (students.length > 0) {
//       const table = $("#studentTable").DataTable();
//       return () => {
//         table.destroy();
//       };
//     }
//   }, [students]);

//   const handleStudentCreated = (newStudent) => {
//     setStudents((prev) => [newStudent, ...prev]);
//   };

//   const handleStudentUpdated = (updatedStudent) => {
//     setStudents((prev) =>
//       prev.map((student) =>
//         student.id === updatedStudent.id ? updatedStudent : student
//       )
//     );
//   };

//   const handleStudentDeleted = (studentId) => {
//     setStudents((prev) => prev.filter((student) => student.id !== studentId));
//   };

//   const openModal = (action, student = null) => {
//     setModalAction(action);
//     setSelectedStudent(student);
//   };

//   const closeModal = () => {
//     setModalAction(null);
//     setSelectedStudent(null);
//   };

//   return (
//     <CContainer fluid className="p-3 bg-light">
//       <CTooltip content="Add a Student" placement="top">
//         <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
//           <CIcon icon={cilUserPlus} />
//         </CButton>
//       </CTooltip>

//       {loading ? (
//         <div className="d-flex justify-content-center p-4">
//           <CSpinner color="primary" />
//         </div>
//       ) : (
//         <table id="studentTable" className="display">
//           <thead>
//             <tr>
//               <th>#</th>
//               <th>Reg Number</th>
//               <th>First Name</th>
//               <th>Last Name</th>
//               <th>Birthdate</th>
//               <th>Gender</th>
//               <th>Email</th>
//               <th>Mobile</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {students.map((student, index) => (
//               <tr key={student.id}>
//                 <td>{index + 1}</td>
//                 <td>{student.regnumber}</td>
//                 <td>{student.first_name}</td>
//                 <td>{student.last_name}</td>
//                 <td>{student.date_of_birth}</td>
//                 <td>{student.gender}</td>
//                 <td>{student.email}</td>
//                 <td>{student.mobile}</td>
//                 <td>
//                   <CIcon
//                     icon={cilPen}
//                     onClick={() => openModal("update", student)}
//                     className="text-primary cursor-pointer me-2"
//                     title="Update"
//                   />
//                   <CIcon
//                     icon={cilTrash}
//                     onClick={() => openModal("delete", student)}
//                     className="text-danger cursor-pointer"
//                     title="Delete"
//                   />
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}

//       <Modal
//         isOpen={!!modalAction}
//         onClose={closeModal}
//         title={{
//           create: "Create Student",
//           update: "Update Student",
//           delete: "Delete Student",
//         }[modalAction]}
//         size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
//       >
//         {modalAction === "create" && (
//           <CreateStudent onStudentCreated={handleStudentCreated} onClose={closeModal} students={students} />
//         )}
//         {modalAction === "update" && (
//           <StudentUpdate studentId={selectedStudent?.id} onClose={closeModal} onStudentUpdated={handleStudentUpdated} students={students} />
//         )}
//         {modalAction === "delete" && (
//           <StudentDeleteConfirm student={selectedStudent} onClose={closeModal} removeStudent={handleStudentDeleted} />
//         )}
//       </Modal>
//     </CContainer>
//   );
// };

// export default StudentList;



import React, { useEffect, useState } from "react";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { CContainer, CButton, CSpinner,CTooltip } from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash,cilPrint,cilDescription } from "@coreui/icons";
import Modal from "../../common/AGPModal";
import axiosInstance from "../../../utils/axiosInstance";
import StudentUpdate from "./StudentUpdate";
import CreateStudent from "./StudentCreate";
import StudentDeleteConfirm from "./StudentDeleteConfirm";
import DataTable from "react-data-table-component";

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/students/students/");
        setStudents(response.data);
      } catch (error) {
        console.error("Error fetching students:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const handleStudentCreated = (newStudent) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  const handleStudentUpdated = (updatedStudent) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === updatedStudent.id ? updatedStudent : student
      )
    );
  };

  const handleStudentDeleted = (studentId) => {
    setStudents((prev) => prev.filter((student) => student.id !== studentId));
  };

  const openModal = (action, student = null) => {
    setModalAction(action);
    setSelectedStudent(student);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedStudent(null);
  };

  const handlePrint = () => {
    const printWindow = window.open("", "", "height=600,width=800");
    const tableHtml = document.getElementById("printable-table").outerHTML;

    printWindow.document.write("<html><head><title>Print Table</title></head><body>");
    printWindow.document.write(tableHtml);
    printWindow.document.write("</body></html>");
    printWindow.document.close();
    printWindow.print();
  };


  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredStudents);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    XLSX.writeFile(workbook, "students.xlsx");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const tableColumn = [
      "Reg Number",
      "First Name",
      "Last Name",
      "Birthdate",
      "Gender",
      "Email",
      "Mobile",
    ];
    const tableRows = filteredStudents.map((student) => [
      student.regnumber,
      student.first_name,
      student.last_name,
      student.date_of_birth,
      student.gender,
      student.email,
      student.mobile,
    ]);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
    });
    doc.save("students.pdf");
  };

  const filteredStudents = students.filter((student) => {
    return (
      student.regnumber.toLowerCase().includes(search.toLowerCase()) ||
      student.first_name.toLowerCase().includes(search.toLowerCase()) ||
      student.last_name.toLowerCase().includes(search.toLowerCase()) ||
      student.email.toLowerCase().includes(search.toLowerCase()) ||
      student.mobile.toLowerCase().includes(search.toLowerCase())
    );
  });

  const columns = [
    {
      name: "#",
      selector: (row, index) => index + 1,
      width: "60px",
    },
    {
      name: "Reg Number",
      selector: (row) => row.regnumber,
      sortable: true,
    },
    {
      name: "First Name",
      selector: (row) => row.first_name,
      sortable: true,
    },
    {
      name: "Last Name",
      selector: (row) => row.last_name,
      sortable: true,
    },
    {
      name: "Birthdate",
      selector: (row) => row.date_of_birth,
    },
    {
      name: "Gender",
      selector: (row) => row.gender,
    },
    {
      name: "Email",
      selector: (row) => row.email,
    },
    {
      name: "Mobile",
      selector: (row) => row.mobile,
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
    },
  ];

  return (
    <CContainer fluid className="p-3 bg-light">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <div className="d-flex gap-2 mb-2 mb-md-0">
          <CButton onClick={exportToExcel} color="success">
            Excel
          </CButton>
          <CSVLink
            data={filteredStudents}
            filename="students.csv"
            className="btn btn-info"
          >
            CSV
          </CSVLink>
          <CButton onClick={exportToPDF} color="danger">
            <CIcon icon={cilDescription} className="me-1" />
            PDF
          </CButton>
          <CButton onClick={handlePrint} color="secondary">
            <CIcon icon={cilPrint} className="me-1" />
            Print
          </CButton>
        </div>
        <div className="ms-auto" style={{ maxWidth: "250px" }}>
          <input
            type="text"
            placeholder="Search..."
            className="form-control"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <CTooltip content="Add a College" placement="top">
            <CButton color="primary" onClick={() => openModal("create")}> 
              <CIcon icon={cilUserPlus} />
            </CButton>
        </CTooltip>
        
      </div>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredStudents}
          pagination
          highlightOnHover
          striped
        />
      )}

      <Modal
        isOpen={!!modalAction}
        onClose={closeModal}
        title={{
          create: "Create Student",
          update: "Update Student",
          delete: "Delete Student",
        }[modalAction]}
        size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
      >
        {modalAction === "create" && (
          <CreateStudent
            onStudentCreated={handleStudentCreated}
            onClose={closeModal}
            students={students}
          />
        )}
        {modalAction === "update" && (
          <StudentUpdate
            studentId={selectedStudent?.id}
            onClose={closeModal}
            onStudentUpdated={handleStudentUpdated}
            students={students}
          />
        )}
        {modalAction === "delete" && (
          <StudentDeleteConfirm
            student={selectedStudent}
            onClose={closeModal}
            removeStudent={handleStudentDeleted}
          />
        )}
      </Modal>
    </CContainer>
  );
};

export default StudentList;
