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
  cilUserPlus,
  cilPen,
  cilTrash,
  cilPrint,
  cilDescription,
} from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import DataTable from "react-data-table-component";
import * as XLSX from "xlsx";
import CourseUpdate from "./CourseUpdate";
import CourseDeleteConfirm from "./CourseDeleteConfirm";
import CreateCourse from "./CreateCourse";
import Modal from "../../common/AGPModal";
import axiosInstance from "../../../utils/axiosInstance";

const stripHTML = (html) => {
  const div = document.createElement("div");
  div.innerHTML = html || "";
  return div.textContent || div.innerText || "";
};

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/courses/courses/");
        const sortedCourses = response.data.sort((a, b) => b.id - a.id);
        setCourses(response.data);
        setFilteredCourses(response.data);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = courses.filter((course) =>
      course.name?.toLowerCase()?.includes(lowerSearch) ||
      course.code?.toLowerCase()?.includes(lowerSearch) ||
      course.highlights?.toLowerCase()?.includes(lowerSearch)
    );
    setFilteredCourses(filtered);
  }, [search, courses]);

  const handleCourseCreated = (newCourse) => {
    // Add the new course at the top without sorting
    setCourses((prevCourses) => [newCourse, ...prevCourses]);
    setFilteredCourses((prevCourses) => [newCourse, ...prevCourses]);
  };

  const handleCourseUpdated = (updatedCourse) => {
    const updated = courses.map((course) =>
      course.id === updatedCourse.id ? updatedCourse : course
    );
    setCourses(updated);
    setFilteredCourses(updated);
  };

  const handleCourseDeleted = (courseId) => {
    const updated = courses.filter((course) => course.id !== courseId);
    setCourses(updated);
    setFilteredCourses(updated);
  };

  const openModal = (action, course = null) => {
    setModalAction(action);
    setSelectedCourse(course);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedCourse(null);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Course List", 14, 10);
    const tableColumn = ["#", "Name","Code","Highlights"];
    const tableRows = filteredCourses.map((course, index) => [
      index + 1,
      course.name,
      course.code,
      stripHTML(course.highlights), 
    ]);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });
    doc.save("courses.pdf");
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredCourses);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Courses");
    XLSX.writeFile(workbook, "course_list.xlsx");
  };

  const printTable = () => {
    const printWindow = window.open("", "_blank");
    const htmlContent = `
      <html>
        <head><title>Print</title></head>
        <body>
          <h3>Course List</h3>
          <table border="1" cellpadding="5" cellspacing="0">
            <thead>
              <tr><th>#</th><th>Name</th><th>Highlights</th><th>Code</th></tr>
            </thead>
            <tbody>
              ${filteredCourses
                .map(
                  (course, i) =>
                    `<tr><td>${i + 1}</td><td>${course.name}</td><td>${course.code}</td><td>${course.highlights}</td></tr>`
                )
                .join("")}
            </tbody>
          </table>
        </body>
      </html>`;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
  };

  const columns = [
    {
      name: "#",
      selector: (row, index) => index + 1,
      width: "60px",
      sortable: false,
    },
    {
      name: "Name",
      selector: (row) => row.name,
      sortable: true,
    },
    {
      name: "Code",
      selector: (row) => row.code,
      sortable: true,
    },
    {
      name: "Highlights",
      selector: (row) => stripHTML(row.highlights), // Strip HTML when displaying in table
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
      width: "120px",
    },
  ];

  const csvHeaders = [
    { label: "Name", key: "name" },
    { label: "Highlights", key: "highlights" },
    { label: "Code", key: "code" },
  ];

  return (
    <CContainer fluid className="p-3 bg-light">
      <CRow className="mb-3 align-items-center justify-content-between">
        <CCol md={6} className="d-flex gap-2 flex-wrap align-items-center">
          <CSVLink
            data={filteredCourses}
            headers={csvHeaders}
            filename={"courses.csv"}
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
            placeholder="Search by Course Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <CTooltip content="Add a Course" placement="top">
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
        <DataTable
          columns={columns}
          data={filteredCourses}
          highlightOnHover
          striped
          responsive
          pagination={false} // Disable pagination/footer
        />
      )}

      <Modal
        isOpen={!!modalAction}
        onClose={closeModal}
        title={{
          create: "Create Course",
          update: "Update Course",
          delete: "Delete Course",
        }[modalAction]}
        size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
      >
        {modalAction === "create" && (
          <CreateCourse onCourseCreated={handleCourseCreated} onClose={closeModal} courses={courses} />
        )}
        {modalAction === "update" && (
          <CourseUpdate
            courseId={selectedCourse?.id}
            onClose={closeModal}
            onCourseUpdated={handleCourseUpdated}
            courses={courses}
          />
        )}
        {modalAction === "delete" && (
          <CourseDeleteConfirm
            course={selectedCourse}
            onClose={closeModal}
            removeCourse={handleCourseDeleted}
          />
        )}
      </Modal>
    </CContainer>
  );
};

export default CourseList;
