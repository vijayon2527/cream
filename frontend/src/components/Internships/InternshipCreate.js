import React, { useState, useEffect } from "react";
import {
  CCardBody,
  CForm,
  CFormInput,
  CFormTextarea,  // Import CFormTextarea for multi-line input
  CButton,
  CAlert,
  CInputGroup,
  CInputGroupText,
} from "@coreui/react";
import {
  cilBriefcase, cilLibrary, cilList, cilUser, cilMoney,
  cilRoom, cilCalendar, cilIndustry
} from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosInstance";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const notify = (message) => toast(message);

const CreateInternship = ({ onInternshipCreated, onClose }) => {
  const [internship, setInternship] = useState({
    job_title: "",
    qualification: "",
    skills: "",
    experience: "",
    positions: "",
    salary: "",
    selection_mode: "",
    job_location: "",
    last_date: "",
    job_description: "",
  });

  const [companyName, setCompanyName] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    axiosInstance.get("api/users/me/")
      .then(res => {
        setCompanyName(res.data.company?.name || "");
      })
      .catch(() => {
        setCompanyName("");
      });
  }, []);

  const validateForm = () => {
    const requiredFields = [
      "job_title", "qualification", "skills", "experience",
      "positions", "salary", "selection_mode", "job_location",
      "last_date", "job_description"
    ];
    const newErrors = {};
    requiredFields.forEach((field) => {
      if (!internship[field]?.toString().trim()) {
        newErrors[field] = `${field.replace(/_/g, " ")} is required.`;
      }
    });
    return newErrors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInternship({ ...internship, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setValidated(true);
      return;
    }

    try {
      const response = await axiosInstance.post("api/companies/companies/internships/", internship);
      notify("Internship created successfully!");
      onInternshipCreated(response.data);
      onClose();
      setMessage("Internship created successfully!");
      setInternship({
        job_title: "",
        qualification: "",
        skills: "",
        experience: "",
        positions: "",
        salary: "",
        selection_mode: "",
        job_location: "",
        last_date: "",
        job_description: "",
      });
      setErrors({});
      setValidated(false);
    } catch (err) {
      const errorData = err.response?.data;
      const errorMsg = typeof errorData === "object"
        ? Object.values(errorData).flat().join(", ")
        : "Failed to create internship.";
      setError(errorMsg);
    }
  };

  const renderInput = (name, placeholder, icon, type = "text") => (
    <div className="mb-3">
      <CInputGroup>
        <CFormInput
          type={type}
          name={name}
          placeholder={placeholder}
          value={internship[name]}
          onChange={handleInputChange}
          className={errors[name] ? "is-invalid" : ""}
        />
        {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
      </CInputGroup>
    </div>
  );

  const renderTextarea = (name, placeholder) => (
    <div className="mb-3">
      <CInputGroup>
        <CFormTextarea
          name={name}
          placeholder={placeholder}
          value={internship[name]}
          onChange={handleInputChange}
          className={errors[name] ? "is-invalid" : ""}
          rows="3"
        />
        {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
      </CInputGroup>
    </div>
  );

  return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}

      <CForm onSubmit={handleSubmit} noValidate>
        {renderInput("job_title", "Job Title", cilBriefcase)}

        {companyName && (
          <div className="mb-3">
            <CInputGroup>
              <CFormInput value={companyName} disabled />
            </CInputGroup>
          </div>
        )}

        {renderInput("qualification", "Qualification", cilLibrary)}

        {/* Updated for skills as a Textarea */}
        {renderTextarea("skills", "Skills (separate with commas)")}

        {renderInput("experience", "Experience", cilUser)}
        {renderInput("positions", "Number of Positions", cilUser, "number")}
        {renderInput("salary", "Salary", cilMoney, "number")}
        {renderInput("selection_mode", "Selection Mode", cilList)}
        {renderInput("job_location", "Job Location", cilRoom)}
        {renderInput("last_date", "Last Date to Apply", cilCalendar, "date")}

        {/* Rich Text Editor for Job Description */}
        <div className="mb-3">
          <label className="form-label">Job Description</label>
          <ReactQuill
            theme="snow"
            value={internship.job_description}
            onChange={(content) =>
              setInternship((prev) => ({
                ...prev,
                job_description: content,
              }))
            }
            className={errors["job_description"] ? "is-invalid" : ""}
          />
          {errors["job_description"] && (
            <div className="invalid-feedback d-block">
              {errors["job_description"]}
            </div>
          )}
        </div>

        <CButton type="submit" color="info" className="w-100">
          Create Internship
        </CButton>
      </CForm>
    </CCardBody>
  );
};

export default CreateInternship;
