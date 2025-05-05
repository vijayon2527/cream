import React, { useState, useEffect } from "react";
import Select from "react-select";
import Papa from "papaparse";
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

const notify = (message) => toast(message);

const FileUpload = ({ refreshStudents, onStudentCreated, onClose }) => {
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [file, setFile] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [duplicates, setDuplicates] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const fetchCollegeCourses = async () => {
      setLoadingCourses(true);
      try {
        const response = await axiosInstance.get("/api/instutions/college/courses/");
        if (response.data.courses) {
          setCourses(response.data.courses.map((course) => ({ value: course.id, label: course.name })));
        }
      } catch (err) {
        setError("Failed to load courses.");
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchCollegeCourses();
  }, []);

  const handleFileChange = (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;

    Papa.parse(uploadedFile, {
      complete: (result) => {
        const data = result.data;
        const seen = new Set();
        const duplicateRows = [];

        data.forEach((row, index) => {
          const key = `${row.regnumber}-${row.email}-${row.phone_number}-${row.aadhar_number}`;
          if (seen.has(key)) {
            duplicateRows.push(`Duplicate found at row ${index + 1}`);
          } else {
            seen.add(key);
          }
        });

        if (duplicateRows.length > 0) {
          setError("Duplicate records found. Please correct them before uploading.");
          setDuplicates(duplicateRows);
        } else {
          setFile(uploadedFile);
          setError("");
          setDuplicates([]);
        }
      },
      header: true,
    });
  };

  const handleFileUpload = async () => {
    if (!file) {
      setError("Please select a file first.");
      return;
    }
    if (!selectedCourse) {
      setError("Please select a course first.");
      return;
    }
    if (duplicates.length > 0) {
      setError("Fix duplicate records before uploading.");
      return;
    }

    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("course_code", selectedCourse.value);

    try {
      const response = await axiosInstance.post("/api/students/students/bulk_upload_students/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      notify("File uploaded successfully!");
      refreshStudents();
      setMessage("File uploaded successfully!");

      if (onStudentCreated) {
        onStudentCreated(response.data); // Send the created student back to parent
      }
  
      if (onClose) {
        onClose(); // Close the modal
      }
      setError("");
    } catch (err) {
      setError("File upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      {duplicates.length > 0 && (
        <CAlert color="warning">
          <strong>Duplicate Entries Found:</strong>
          <ul>
            {duplicates.map((dup, index) => (
              <li key={index}>{dup}</li>
            ))}
          </ul>
        </CAlert>
      )}
      <CForm>
        <CRow>
          <CCol md={6}>
            <Select
              options={courses}
              placeholder="Select Course"
              isLoading={loadingCourses}
              className="mb-3"
              onChange={setSelectedCourse}
            />
          </CCol>
        </CRow>
      </CForm>
      <CForm>
        <CRow className="mt-3">
          <CCol md={6}>
            <CInputGroup>
              <CInputGroupText>
                <CIcon icon={cilCloudUpload} />
              </CInputGroupText>
              <CFormInput
                type="file"
                name="file"
                onChange={handleFileChange}
                accept=".csv"
              />
            </CInputGroup>
          </CCol>
        </CRow>
        <CButton
          color="primary"
          className="mt-4"
          onClick={handleFileUpload}
          disabled={isUploading || error || duplicates.length > 0}
        >
          {isUploading ? "Uploading..." : "Upload Students"}
        </CButton>
      </CForm>
    </CCardBody>
  );
};

export default FileUpload;
