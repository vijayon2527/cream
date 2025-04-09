// import React, { useEffect, useState } from "react";
// import $ from "jquery";
// import "datatables.net";
// import "datatables.net-dt/css/dataTables.dataTables.css";
// import { CContainer, CTooltip, CSpinner, CButton } from "@coreui/react";
// import CIcon from "@coreui/icons-react";
// import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
// import CreateCompany from "./CreateCompany";
// import CompanyUpdate from "./CompanyUpdate";
// import CompanyDeleteConfirm from "./CompanyDeleteConfirm";
// import Modal from "../../common/AGPModal";
// import axiosInstance from "../../../utils/axiosInstance";

// const CompanyList = () => {
//   const [companies, setCompanies] = useState([]);
//   const [selectedCompany, setSelectedCompany] = useState(null);
//   const [modalAction, setModalAction] = useState(null);
//   const [loading, setLoading] = useState(false);

//   // Fetch companies from API
//   useEffect(() => {
//     const fetchCompanies = async () => {
//       setLoading(true);
//       try {
//         const response = await axiosInstance.get("/api/companies/");
//         setCompanies(response.data);
//       } catch (error) {
//         console.error("Error fetching companies:", error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCompanies();
//   }, []);

//   // Initialize DataTable after data loads
//   useEffect(() => {
//     if (companies.length > 0) {
//       const table = $("#companyTable").DataTable();
//       return () => {
//         table.destroy();
//       };
//     }
//   }, [companies]);

//   // Handlers for CRUD actions
//   const handleCompanyCreated = (newCompany) => {
//     setCompanies((prev) => [newCompany, ...prev]);
//   };

//   const handleCompanyUpdated = (updatedCompany) => {
//     setCompanies((prev) =>
//       prev.map((company) =>
//         company.id === updatedCompany.id ? updatedCompany : company
//       )
//     );
//   };

//   const handleCompanyDeleted = (companyId) => {
//     setCompanies((prev) => prev.filter((company) => company.id !== companyId));
//   };

//   const openModal = (action, company = null) => {
//     setModalAction(action);
//     setSelectedCompany(company);
//   };

//   const closeModal = () => {
//     setModalAction(null);
//     setSelectedCompany(null);
//   };

//   return (
//     <CContainer fluid className="p-3 bg-light">
//       <CTooltip content="Add a Company" placement="top">
//         <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
//           <CIcon icon={cilUserPlus} />
//         </CButton>
//       </CTooltip>

//       {loading ? (
//         <div className="d-flex justify-content-center p-4">
//           <CSpinner color="primary" />
//         </div>
//       ) : (
//         <table id="companyTable" className="display">
//           <thead>
//             <tr>
//               <th>#</th>
//               <th>Company Name</th>
//               <th>Company ID</th>
//               <th>Type</th>
//               <th>Business</th>
//               <th>City</th>
//               <th>State</th>
//               <th>Recruiter</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {companies.map((company, index) => (
//               <tr key={company.id}>
//                 <td>{index + 1}</td>
//                 <td>{company.company}</td>
//                 <td>{company.companyid}</td>
//                 <td>{company.company_type}</td>
//                 <td>{company.business}</td>
//                 <td>{company.city}</td>
//                 <td>{company.state}</td>
//                 <td>{company.recruiter}</td>
//                 <td>
//                   <CIcon
//                     icon={cilPen}
//                     onClick={() => openModal("update", company)}
//                     className="text-primary cursor-pointer me-2"
//                     title="Update"
//                   />
//                   <CIcon
//                     icon={cilTrash}
//                     onClick={() => openModal("delete", company)}
//                     className="text-danger cursor-pointer"
//                     title="Delete"
//                   />
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}

//       {/* CRUD Modals */}
//       <Modal
//         isOpen={!!modalAction}
//         onClose={closeModal}
//         title={
//           {
//             create: "Create Company",
//             update: "Update Company",
//             delete: "Delete Company",
//           }[modalAction]
//         }
//         size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
//       >
//         {modalAction === "create" && (
//           <CreateCompany
//             onCompanyCreated={handleCompanyCreated}
//             onClose={closeModal}
//             companies={companies}
//           />
//         )}
//         {modalAction === "update" && (
//           <CompanyUpdate
//             companyId={selectedCompany?.id}
//             onClose={closeModal}
//             onCompanyUpdated={handleCompanyUpdated}
//             companies={companies}
//           />
//         )}
//         {modalAction === "delete" && (
//           <CompanyDeleteConfirm
//             company={selectedCompany}
//             onClose={closeModal}
//             removeCompany={handleCompanyDeleted}
//           />
//         )}
//       </Modal>
//     </CContainer>
//   );
// };

// export default CompanyList;


import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { CContainer, CTooltip, CSpinner, CButton,CCol,CRow,CFormInput } from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash,cilDescription } from "@coreui/icons";
import CreateCompany from "./CreateCompany";
import CompanyUpdate from "./CompanyUpdate";
import CompanyDeleteConfirm from "./CompanyDeleteConfirm";
import Modal from "../../common/AGPModal";
import axiosInstance from "../../../utils/axiosInstance";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";


const CompanyList = () => {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filterText, setFilterText] = useState("");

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
    company.company.toLowerCase().includes(filterText.toLowerCase())||
    company.companyid.toLowerCase().includes(filterText.toLowerCase())
  );

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredCompanies); // or companies
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Companies");
    XLSX.writeFile(workbook, "company_list.xlsx");
  };
  

  const columns = [
    {
      name: "#",
      selector: (row, index) => index + 1,
      width: "60px",
    },
    {
      name: "Company Name",
      selector: (row) => row.company,
      sortable: true,
      wrap: true,
      style: {
        minWidth: "200px",
        whiteSpace: "normal",
        wordBreak: "break-word",
      },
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
      name: "Business",
      selector: (row) => row.business,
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

  const headers = [
    { label: "Company Name", key: "company" },
    { label: "Company ID", key: "companyid" },
    { label: "Type", key: "company_type" },
    { label: "Business", key: "business" },
    { label: "City", key: "city" },
    { label: "State", key: "state" },
    { label: "Recruiter", key: "recruiter" },
  ];

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = [
      "Company Name",
      "Company ID",
      "Type",
      "Business",
      "City",
      "State",
      "Recruiter",
    ];
    const tableRows = [];

    filteredCompanies.forEach((item) => {
      const row = [
        item.company,
        item.companyid,
        item.company_type,
        item.business,
        item.city,
        item.state,
        item.recruiter,
      ];
      tableRows.push(row);
    });

    doc.autoTable(tableColumn, tableRows, { startY: 20 });
    doc.text("Company List", 14, 15);
    doc.save("company_list.pdf");
  };

  const printTable = () => {
    const printContent = document.getElementById("company-print-section").innerHTML;
    const WinPrint = window.open("", "", "width=900,height=650");
    WinPrint.document.write(`
      <html>
        <head>
          <title>Print</title>
          <style>
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th, td {
              padding: 8px;
              border: 1px solid #ccc;
              text-align: left;
            }
          </style>
        </head>
        <body>${printContent}</body>
      </html>
    `);
    WinPrint.document.close();
    WinPrint.focus();
    WinPrint.print();
    WinPrint.close();
  };

  return (
    <CContainer fluid className="p-3 bg-light">
          <CRow className="mb-3 align-items-center justify-content-between">
            <CCol md={6} className="d-flex gap-2 flex-wrap align-items-center">
              <CSVLink
                data={filteredCompanies}
                headers={headers}
                filename="company_list.csv"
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
                Print
              </CButton>
            </CCol>
            <CCol md={6} className="d-flex justify-content-end align-items-center gap-2">
              <CFormInput
                type="text"
                placeholder="Search Company Name"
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
        <div id="company-print-section">
          <DataTable
            columns={columns}
            data={filteredCompanies}
            pagination
            highlightOnHover
            striped
            responsive
          />
        </div>
      )}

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
