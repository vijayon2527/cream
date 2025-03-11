import React, { useState, useEffect } from "react";
import {
  CCardBody,
  CForm,
  CFormInput,
  CButton,
  CRow,
  CCol,
  CFormLabel,
} from "@coreui/react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axiosInstance from "../../../utils/axiosInstance";

const CompanyUpdate = ({ companyId, onClose, onCompanyUpdated }) => {
  const [company, setCompany] = useState({
    company: "",
    companytype: "",
    business: "",
    address: "",
    city: "",
    state: "",
    recruiter: "",
    mobile: "",
    recruiteremail: "",
    date: "",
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
    if (!validateForm()) return;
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
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      onCompanyUpdated(response.data);
      toast.success("Company updated successfully! 🎉");
      onClose();
    } catch (err) {
      console.error("Update Error:", err.response?.data);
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
            "company",
            "companytype",
            "business",
            "address",
            "city",
            "state",
            "recruiter",
            "mobile",
            "recruiteremail",
          ].map((field, index) => (
            <CCol md={6} key={index} className="mb-3">
              <CFormLabel>{field.charAt(0).toUpperCase() + field.slice(1)}</CFormLabel>
              <CFormInput
                type={field === "mobile" ? "tel" : field === "recruiteremail" ? "email" : "text"}
                name={field}
                value={company[field]}
                onChange={handleChange}
                className={errors[field] ? "border-danger" : ""}
              />
              {errors[field] && <small className="text-danger">{errors[field]}</small>}
            </CCol>
          ))}
          <CCol md={6} className="mb-3">
            <CFormLabel>Logo</CFormLabel>
            <CFormInput type="file" name="logo" onChange={handleFileChange} />
            {company.logo && (
              <div className="mt-2">
                <img
                  src={typeof company.logo === "string" ? company.logo : URL.createObjectURL(company.logo)}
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
