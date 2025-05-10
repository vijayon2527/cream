import React, { useState } from "react";
import {
  CCardBody,
  CForm,
  CFormInput,
  CButton,
  CAlert,
  CRow,
  CCol
} from "@coreui/react";
import { toast } from "react-toastify";
import axiosInstance from "../../../utils/axiosInstance";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css"; // Import ReactQuill styles

const notify = (message) => toast.success(message);

const CreateCompany = ({ onCompanyCreated, onClose }) => {
  const [company, setCompany] = useState({
    company: "",
    companyid: "",
    company_type: "",
    business: "",
    description: "", // added description
    address: "",
    city: "",
    state: "",
    recruiter: "",
    mobile: "",
    recruiter_email: "",
    logo: null,
    description: "",  // Added description field
  });

  const [errors, setErrors] = useState({});
  const [validated, setValidated] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCompany({ ...company, [name]: value });

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: value ? "" : prevErrors[name],
    }));
  };

  const handleFileChange = (e) => {
    setCompany({ ...company, logo: e.target.files[0] });
  };

  const handleDescriptionChange = (value) => {
    setCompany({ ...company, description: value });
  };

  const validateForm = () => {
    let newErrors = {};
    Object.keys(company).forEach((key) => {
      if (!company[key] && key !== "logo") {
        newErrors[key] = "This field is required";
      }
    });

    setErrors(newErrors);
    setValidated(true);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const formData = new FormData();
      Object.keys(company).forEach((key) => {
        if (company[key] !== null) {
          formData.append(key, company[key]);
        }
      });

      setError("");
      const response = await axiosInstance.post("/api/companies/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("Company Created Response", response.data);
      notify(response.data.message || "Company created successfully!");
      setMessage(response.data.message || "Company created successfully!");

      const newCompany = response.data.data || response.data;
      onCompanyCreated(newCompany);
      onClose();

      setCompany({
        company: "",
        companyid: "",
        company_type: "",
        business: "",
        description: "",
        address: "",
        city: "",
        state: "",
        recruiter: "",
        mobile: "",
        recruiter_email: "",
        logo: null,
        description: "", // Reset description field
      });

      setValidated(false);
    } catch (err) {
      const errorData = err.response?.data;
      setError(
        typeof errorData === "object"
          ? Object.values(errorData).flat().join(", ")
          : "Failed to create company."
      );
      setMessage("");
    }
  };

  return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      <CForm onSubmit={handleSubmit} noValidate validated={validated}>
        <CRow>
          <CCol md={6}>
            {["company", "companyid", "company_type", "business", "address", "city"].map((field) => (
              <div className="mb-3" key={field}>
                <CFormInput
                  type="text"
                  name={field}
                  value={company[field]}
                  onChange={handleChange}
                  placeholder={`Enter ${field.replace(/([a-z])([A-Z])/g, "$1 $2").toUpperCase()}`}
                  required
                  feedbackInvalid={`Please provide a valid ${field}.`}
                  invalid={validated && !!errors[field]}
                  label={field.replace(/([a-z])([A-Z])/g, "$1 $2").toUpperCase()}
                />
              </div>
            ))}

            {/* Description field */}
            <div className="mb-3">
              <label htmlFor="description">Description</label>
              <CFormInput
                component="textarea"
                rows={3}
                name="description"
                value={company.description}
                onChange={handleChange}
                placeholder="Enter company description"
                required
                feedbackInvalid="Please provide a valid description."
                invalid={validated && !!errors.description}
              />
            </div>
          </CCol>

          <CCol md={6}>
            {["state", "recruiter", "mobile", "recruiter_email"].map((field) => (
              <div className="mb-3" key={field}>
                <CFormInput
                  type={field === "mobile" ? "tel" : field === "recruiter_email" ? "email" : "text"}
                  name={field}
                  value={company[field]}
                  onChange={handleChange}
                  placeholder={`Enter ${field.replace(/([a-z])([A-Z])/g, "$1 $2").toUpperCase()}`}
                  required
                  feedbackInvalid={`Please provide a valid ${field}.`}
                  invalid={validated && !!errors[field]}
                  label={field.replace(/([a-z])([A-Z])/g, "$1 $2").toUpperCase()}
                />
              </div>
            ))}

            <div className="mb-3">
            <label className="form-label">Company Logo</label>
              <CFormInput type="file" name="logo" onChange={handleFileChange} />
              {company.logo && (
                <div className="mt-2">
                  <img
                    src={URL.createObjectURL(company.logo)}
                    alt="Company Logo"
                    style={{ width: "100px", height: "100px", objectFit: "cover", borderRadius: "5px" }}
                  />
                </div>
              )}
            </div>
          </CCol>
        </CRow>
        <CRow>
          <CCol md={12}>
            <div className="mb-3">
              <label className="form-label">Description</label>
              <ReactQuill
                value={company.description}
                onChange={handleDescriptionChange}
                placeholder="Enter company description"
                required
              />
              {validated && errors.description && <div className="text-danger">{errors.description}</div>}
            </div>
          </CCol>
        </CRow>
        <CButton type="submit" color="info" className="w-100">
          Create Company
        </CButton>
      </CForm>
    </CCardBody>
  );
};

export default CreateCompany;
