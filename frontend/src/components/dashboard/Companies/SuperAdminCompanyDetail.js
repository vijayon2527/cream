import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CCard,
  CCardBody,
  CContainer,
  CRow,
  CCol,
  CSpinner,
  CButton,
} from "@coreui/react";
import { toast } from "react-toastify";
import axiosInstance from "../../../utils/axiosInstance";

const notify = (msg, type = "error") => toast[type](msg);
const BASE_URL = "http://127.0.0.1:8000";

const SuperCompanyDetails = () => {
  const { companyId } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [logo, setLogo] = useState(null);

  useEffect(() => {
    const fetchCompanyDetails = async () => {
      try {
        const res = await axiosInstance.get(`/api/companies/${companyId}/`);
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

  const handleFileChange = (e) => {
    setLogo(e.target.files[0]);
  };

  const handleSave = async () => {
    const formDataToSend = new FormData();

    const fields = [
      "company",
      "recruiter",
      "mobile",
      "recruiter_email",
      "address",
      "companyid",
      "company_type",
      "business",
      "state",
      "city",
      "description",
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
        `/api/companies/${companyId}/`,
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
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Company Profile</h2>

        {/* Back Button aligned to the right */}
        <CButton
          color="secondary"
          onClick={() => navigate(-1)}
        >
          <i className="fa fa-arrow-left me-2"></i> Back
        </CButton>
      </div>

      <CRow>
        <CCol md={4}>
          <CCard>
            <CCardBody className="text-center">
              <div style={{ position: "relative", width: "120px", margin: "0 auto" }}>
                <img
                  src={company.logo}
                  alt="Company Logo"
                  style={{
                    width: "120px",
                    height: "120px",
                    objectFit: "cover",
                    borderRadius: "50%",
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
              <CRow className="mb-3">
                <CCol md={3}>
                    <strong>Recruiter:</strong><p className="text-muted"> {company.recruiter}
                  </p>
                </CCol>
                <CCol md={3}>
                    <strong>Mobile:</strong><p className="text-muted"> {company.mobile}
                  </p>
                </CCol>
                <CCol md={3}>
                    <strong>Email:</strong><p className="text-muted"> {company.recruiter_email}
                  </p>
                </CCol>
                <CCol md={3}>
                  <strong>Location</strong><p className="text-muted">{formData.address?.split(",").pop() || "N/A"}                  </p>
                </CCol>
              </CRow>
              <p>
                <strong></strong>{" "}
                <span
                  dangerouslySetInnerHTML={{ __html: company.description }}
                />
              </p>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  );
};

export default SuperCompanyDetails;
