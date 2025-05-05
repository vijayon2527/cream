import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  CCard,
  CCardBody,
  CContainer,
  CRow,
  CCol,
  CSpinner,
  CButton,
  CForm,
  CFormInput,
  CFormLabel,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilCamera } from "@coreui/icons";
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import axiosInstance from "../../../utils/axiosInstance";

const notify = (msg, type = "error") => toast[type](msg);
const BASE_URL = "http://127.0.0.1:8000";

const CompanyProfile = () => {
  const { companyId } = useParams();
  const [company, setCompany] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [logo, setLogo] = useState(null);

  useEffect(() => {
    const fetchCompanyDetails = async () => {
      try {
        const res = await axiosInstance.get(`api/companies/companies/profile/`);
        setCompany(res.data);
        setFormData(res.data);
      } catch (err) {
        console.error(err);
        notify("Failed to fetch company details.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompanyDetails();
  }, [companyId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleFileChange = (e) => {
    setLogo(e.target.files[0]);
  };

  const handleSave = async () => {
    const formDataToSend = new FormData();

    const fields = [
      "company", "recruiter", "mobile", "recruiter_email", "address",
      "companyid", "company_type", "business", "state", "city", "description"
    ];
    fields.forEach((key) => {
      if (formData[key] !== undefined) {
        formDataToSend.append(key, formData[key]);
      }
    });

    if (logo) {
      formDataToSend.append("logo", logo);
    }

    try {
      const res = await axiosInstance.put(
        `/api/companies/companies/profile/`,
        formDataToSend,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setCompany(res.data);
      setEditMode(false);
      notify("Company updated successfully", "success");
    } catch (err) {
      console.error("Update Error:", err.response?.data || err.message);
      notify("Failed to update company.");
    }
  };

  if (isLoading) return <CSpinner color="primary" />;
  if (!company) return <div>No company data found</div>;

  const logoUrl = logo
    ? URL.createObjectURL(logo)
    : company.logo
    ? `${BASE_URL}${company.logo}`
    : "https://via.placeholder.com/150";

  return (
    <CContainer fluid className="py-4">
      <h5 className="mb-4">Super Admin Dashboard</h5>
      <CRow>
        <CCol md={4}>
          <CCard>
            <CCardBody className="text-center">
            <div style={{ position: "relative", width: "120px", margin: "0 auto" }}>
            <img
              src={logoUrl}
              alt="Company Logo"
              style={{
                width: "120px",
                height: "120px",
                objectFit: "cover",
                borderRadius: "50%", // ✅ makes it round
                border: "2px solid #ddd",
              }}
            />
            {editMode && (
              <>
                <label
                  htmlFor="logoUpload"
                  style={{
                    position: "absolute",
                    bottom: "0",
                    right: "0",
                    backgroundColor: "#fff",
                    borderRadius: "50%",
                    padding: "6px",
                    cursor: "pointer",
                    boxShadow: "0 0 6px rgba(0,0,0,0.2)",
                  }}
                >
                  <i className="fa fa-camera" />
                </label>
                <input
                  type="file"
                  id="logoUpload"
                  name="logo"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
              </>
            )}
          </div>

              <h5 className="mt-3">{company.company}</h5>
              <hr />
              <p>
                <strong>Address:</strong>
                <br />
                {company.city}, {company.state}
              </p>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={8}>
          <CCard>
            <CCardBody>
              <div className="d-flex justify-content-end mb-2">
                {!editMode && (
                  <CButton color="info" onClick={() => setEditMode(true)}>
                    Edit
                  </CButton>
                )}
              </div>

              {editMode ? (
                <CForm>
                  <CRow className="mb-3">
                    <CCol md={6}>
                      <CFormInput name="company" label="Company" value={formData.company || ""} onChange={handleInputChange} />
                    </CCol>
                    <CCol md={6}>
                      <CFormInput name="recruiter" label="Recruiter" value={formData.recruiter || ""} onChange={handleInputChange} />
                    </CCol>
                    <CCol md={6}>
                      <CFormInput name="mobile" label="Mobile" value={formData.mobile || ""} onChange={handleInputChange} />
                    </CCol>
                    <CCol md={6}>
                      <CFormInput name="recruiter_email" label="Email" value={formData.recruiter_email || ""} onChange={handleInputChange} />
                    </CCol>
                    <CCol md={6}>
                      <CFormInput name="address" label="Address" value={formData.address || ""} onChange={handleInputChange} />
                    </CCol>
                    <CCol md={6}>
                      <CFormInput name="companyid" label="Company ID" value={formData.companyid || ""} onChange={handleInputChange} />
                    </CCol>
                    <CCol md={6}>
                      <CFormInput name="company_type" label="Company Type" value={formData.company_type || ""} onChange={handleInputChange} />
                    </CCol>
                    <CCol md={6}>
                      <CFormInput name="business" label="Business" value={formData.business || ""} onChange={handleInputChange} />
                    </CCol>
                    <CCol md={6}>
                      <CFormInput name="state" label="State" value={formData.state || ""} onChange={handleInputChange} />
                    </CCol>
                    <CCol md={6}>
                      <CFormInput name="city" label="City" value={formData.city || ""} onChange={handleInputChange} />
                    </CCol>
                  </CRow>

                  <div className="mb-3">
                    <CFormLabel>Brief About Company</CFormLabel>
                    <ReactQuill
                      theme="snow"
                      value={formData.description || ""}
                      onChange={(content) =>
                        setFormData((prev) => ({
                          ...prev,
                          description: content,
                        }))
                      }
                      className={formErrors.description ? "is-invalid" : ""}
                    />
                    {formErrors.description && (
                      <div className="invalid-feedback d-block">{formErrors.description}</div>
                    )}
                  </div>

                  <CButton color="success" onClick={handleSave} className="me-2">
                   Update                  
                   </CButton>
                  <CButton color="secondary" onClick={() => setEditMode(false)}>
                    Back
                  </CButton>
                </CForm>
              ) : (
                <>
                  <CRow className="mb-3">
                    <CCol md={3}>
                      <p>
                        <strong>Recruiter:</strong> {company.recruiter}
                      </p>
                    </CCol>
                    <CCol md={3}>
                      <p>
                        <strong>Mobile:</strong> {company.mobile}
                      </p>
                    </CCol>
                    <CCol md={3}>
                      <p>
                        <strong>Email:</strong> {company.recruiter_email}
                      </p>
                    </CCol>
                    <CCol md={3}>
                      <p>
                        <strong>Address:</strong> {company.address}
                      </p>
                    </CCol>
                  </CRow>
                  <p>
                    <strong>Description:</strong>{" "}
                    <span dangerouslySetInnerHTML={{ __html: company.description }} />
                  </p>
                </>
              )}
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  );
};

export default CompanyProfile;

