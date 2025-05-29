import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import {
  CContainer,
  CTooltip,
  CButton,
  CFormInput,
  CRow,
  CCol,
  CSpinner,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash, cilPrint, cilDescription } from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import CreateCollege from "./CreateCollege";
import CollegeUpdate from "./CollegeUpdate";
import CollegeDeleteConfirm from "./CollegeDeleteConfirm";
import axiosInstance from "../../../utils/axiosInstance";
import Modal from "../../common/AGPModal";
import DataTable from "react-data-table-component";

const CollegeList = () => {
  const [colleges, setColleges] = useState([]);
  const [filteredColleges, setFilteredColleges] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchColleges = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("api/instutions/colleges/");
        const sortedColleges = response.data.sort((a, b) => b.id - a.id);
        setColleges(response.data);
        setFilteredColleges(response.data);
      } catch (error) {
        console.error("Error fetching colleges:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, []);

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = colleges.filter((college) =>
      (college.collegeid?.toLowerCase()?.includes(lowerSearch) ||
       (college.college || "").toLowerCase().includes(lowerSearch))
    );
    setFilteredColleges(filtered);
  }, [search, colleges]);

  const handleCollegeCreated = (newCollege) => {
    const updated = [newCollege, ...colleges];
    setColleges(updated);
    setFilteredColleges(updated);
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredColleges);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Colleges");
    XLSX.writeFile(workbook, "college_list.xlsx");
  };

  const handleCollegeUpdated = (updatedCollege) => {
    const updated = colleges.map((college) =>
      college.id === updatedCollege.id ? updatedCollege : college
    );
    setColleges(updated);
    setFilteredColleges(updated);
  };

  const handleCollegeDeleted = (collegeId) => {
    const updated = colleges.filter((college) => college.id !== collegeId);
    setColleges(updated);
    setFilteredColleges(updated);
  };

  const openModal = (action, college = null) => {
    setModalAction(action);
    setSelectedCollege(college);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedCollege(null);
  };

  const columns = [
    {
      name: "#",
      selector: (_, index) => index + 1,
      width: "60px",
    },
    {
      name: "Logo",
      selector: (row) => (
        <Link to={`/dashboard/colleges-details/${row.id}`}>
          <img
            src={row.logo}
            alt={`${row.college} logo`}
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
      name: "Name",
      selector: (row) => (
        <Link
          to={`/dashboard/colleges-details/${row.id}`} // Correct route to college profile
          className="text-decoration-none text-primary"
          style={{ cursor: "pointer" }}
        >
          {row.college}
        </Link>
      ),
      sortable: true,
      wrap: true,
      style: {
        minWidth: "150px",
        whiteSpace: "normal",
        wordBreak: "break-word",
      },
    },
    {
      name: "College ID",
      selector: (row) => row.collegeid,
      sortable: true,
    },
    {
      name: "Type",
      selector: (row) => row.collegetype,
      sortable: true,
    },
    {
      name: "University",
      selector: (row) => row.university,
      sortable: true,
    },
    {
      name: "City",
      selector: (row) => row.city,
      sortable: true,
    },
    {
      name: "District",
      selector: (row) => row.district,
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
    doc.text("College List", 14, 10);

    const tableColumn = ["#", "Name", "College ID", "Type", "University", "City", "District"];
    const tableRows = filteredColleges.map((college, i) => [
      i + 1,
      college.college,
      college.collegeid,
      college.collegetype,
      college.university,
      college.city,
      college.district,
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });

    doc.save("colleges.pdf");
  };

  const printTable = () => {
    const printContent = document.getElementById("printable-area").innerHTML;
    const win = window.open();
    win.document.write(<html><head><title>Print</title></head><body>${printContent}</body></html>);
    win.document.close();
    win.print();
  };

  const csvHeaders = [
    { label: "Name", key: "college" },
    { label: "College ID", key: "collegeid" },
    { label: "Type", key: "collegetype" },
    { label: "University", key: "university" },
    { label: "City", key: "city" },
    { label: "District", key: "district" },
  ];

  return (
    <CContainer fluid className="p-3 bg-light">
      <CRow className="mb-3 align-items-center justify-content-between">
        <CCol md={6} className="d-flex gap-2 flex-wrap align-items-center">
          <CSVLink
            data={filteredColleges}
            headers={csvHeaders}
            filename={"colleges.csv"}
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
            placeholder="Search by College Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <CTooltip content="Add a College" placement="top">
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
        <div id="printable-area">
          <DataTable
            columns={columns}
            data={filteredColleges}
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
          create: "Create College",
          update: "Update College",
          delete: "Delete College",
        }[modalAction]}
        size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
      >
        {modalAction === "create" && (
          <CreateCollege
            onCollegeCreated={handleCollegeCreated}
            onClose={closeModal}
          />
        )}
        {modalAction === "update" && (
          <CollegeUpdate
            collegeId={selectedCollege?.id}
            onClose={closeModal}
            onCollegeUpdated={handleCollegeUpdated}
          />
        )}
        {modalAction === "delete" && (
          <CollegeDeleteConfirm
            college={selectedCollege}
            onClose={closeModal}
            removeCollege={handleCollegeDeleted}
          />
        )}
      </Modal>
    </CContainer>
  );
};

export default CollegeList;
