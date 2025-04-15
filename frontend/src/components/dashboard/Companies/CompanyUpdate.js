import React, { useState, useEffect } from "react";
import {
  CCardBody,
  CForm,
  CFormInput,
  CButton,
  CRow,
  CCol,
  CFormLabel,
  CFormFeedback,
} from "@coreui/react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axiosInstance from "../../../utils/axiosInstance";

const CompanyUpdate = ({ companyId, onClose, onCompanyUpdated }) => {
  const [company, setCompany] = useState({
    companyid: "",
    company: "",
    company_type: "",
    business: "",
    address: "",
    city: "",
    state: "",
    recruiter: "",
    recruiter_email: "",
    mobile: "",
    logo: null,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const response = await axiosInstance.get(`/api/companies/${companyId}/`);
        setCompany({ ...response.data, logo: response.data.logo || null });
      } catch (error) {
        console.error("Error fetching company details:", error);
      }
    };
    if (companyId) fetchCompany();
  }, [companyId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCompany({ ...company, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setCompany({ ...company, logo: e.target.files[0] });
    }
  };

  const validateForm = () => {
    let newErrors = {};
    Object.keys(company).forEach((key) => {
      if (!company[key] && key !== "logo") {
        newErrors[key] = "This field is required";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Submitting form..."); // Debug log
    if (!validateForm()) {
      console.log("Validation failed"); // Debug log
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(company).forEach((key) => {
        if (key === "logo" && company.logo instanceof File) {
          formData.append(key, company.logo);
        } else if (key !== "logo") {
          formData.append(key, company[key]);
        }
      });

      const response = await axiosInstance.put(
        `/api/companies/${companyId}/`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      onCompanyUpdated(response.data);
      toast.success("Company updated successfully!");
      onClose();
    } catch (err) {
      console.error("Update Error:", err?.response?.data || err.message);
      toast.error("Failed to update company. ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CCardBody>
      <CForm onSubmit={handleSubmit} noValidate>
        <CRow className="mb-3">
          {[
            "companyid",
            "company",
            "company_type",
            "business",
            "address",
            "city",
            "state",
            "recruiter",
            "recruiter_email",
            "mobile",
          ].map((field, index) => (
            <CCol md={6} key={index} className="mb-3">
              <CFormLabel>{field.replace("_", " ").toUpperCase()}</CFormLabel>
              <CFormInput
                type={field === "mobile" ? "tel" : "text"}
                name={field}
                value={company[field]}
                onChange={handleChange}
                invalid={!!errors[field]}
              />
              <CFormFeedback invalid>{errors[field]}</CFormFeedback>
            </CCol>
          ))}
          <CCol md={6} className="mb-3">
            <CFormLabel>Logo</CFormLabel>
            <CFormInput type="file" name="logo" onChange={handleFileChange} />
            {company.logo && (
              <div className="mt-2">
                <img
                  src={
                    typeof company.logo === "string"
                      ? company.logo
                      : URL.createObjectURL(company.logo)
                  }
                  alt="Company Logo"
                  style={{ maxWidth: "100px", maxHeight: "100px" }}
                />
              </div>
            )}
          </CCol>
        </CRow>
        <CButton type="submit" color="info" className="w-100" disabled={loading}>
          {loading ? "Updating..." : "Update Company"}
        </CButton>
      </CForm>
    </CCardBody>
  );
};

export default CompanyUpdate;
  