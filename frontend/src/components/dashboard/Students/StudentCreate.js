import React, { useState, useEffect } from "react";
import Select from "react-select";
import {
  CCardBody,
  CForm,
  CButton,
  CAlert,
  CRow,
  CCol,
  CInputGroup,
  CInputGroupText,
  CFormInput,
} from "@coreui/react";
import { cilCloudUpload } from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import { toast } from "react-toastify";
import axiosInstance from "../../../utils/axiosInstance";
import Papa from "papaparse";

const notify = (message) => toast(message);

const CreateStudent = ({ onStudentCreated, onClose }) => {
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [csvFile, setCsvFile] = useState(null);

  useEffect(() => {
    const fetchCollegeCourses = async () => {
      setLoadingCourses(true);
      try {
        const response = await axiosInstance.get("/api/instutions/college/courses/");
        console.log("Fetched Courses:", response.data); // Debugging

        if (response.data.courses) {
          setCourses(response.data.courses.map(course => ({ value: course.id, label: course.name })));
        } else {
          setCourses([]);
        }
      } catch (err) {
        console.error("Error fetching courses:", err);
        setError("Failed to load courses.");
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchCollegeCourses();
  }, []);

  const handleCsvUpload = async () => {
    if (!csvFile) {
      setError("Please select a CSV file first.");
      return;
    }
    Papa.parse(csvFile, {
      complete: async (results) => {
        try {
          await axiosInstance.post("/api/students/students/bulk-upload/", { students: results.data });
          notify("Bulk upload successful!");
          setMessage("Bulk upload successful!");
          setError("");
        } catch (err) {
          setError("Bulk upload failed. Please try again.");
        }
      },
      header: true,
    });
  };

  return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      <CForm>
        <CRow>
          <CCol md={6}>
            <Select options={courses} placeholder="Select Course" isLoading={loadingCourses} className="mb-3" />
          </CCol>
        </CRow>
      </CForm>
      <CRow className="mt-3">
        <CCol md={6}>
          <CInputGroup>
            <CInputGroupText><CIcon icon={cilCloudUpload} /></CInputGroupText>
            <CFormInput type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files[0])} />
          </CInputGroup>
          <CButton color="success" className="mt-2" onClick={handleCsvUpload}>Upload CSV</CButton>
        </CCol>
      </CRow>
    </CCardBody>
  );
};

export default CreateStudent;
