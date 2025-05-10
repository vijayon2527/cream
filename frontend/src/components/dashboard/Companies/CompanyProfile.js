import React, { useEffect, useState } from "react";
import { CContainer, CCard, CCardBody, CButton } from "@coreui/react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../utils/axiosInstance";
import { toast } from "react-toastify";

const notify = (message, type = "error") => toast[type](message);

const CompanyProfileDetail = () => {
  const [formData, setFormData] = useState({
    company: "",
    company_type: "",
    business: "",
    address: "",
    city: "",
    state: "",
    recruiter: "",
    mobile: "",
    recruiter_email: "",
    logo: "",
  });

  const BASE_URL = "http://127.0.0.1:8000";
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCompanyDetails = async () => {
      try {
        const response = await axiosInstance.get("api/companies/companies/profile/");
        if (response.data) {
          setFormData(response.data);
        }
      } catch (err) {
        notify("Error fetching company data.");
      }
    };

    fetchCompanyDetails();
  }, []);

  return (
    <CContainer>
      <div className="d-flex justify-content-between align-items-center shadow-sm mb-3">
        <h2>Company Profile</h2>
        <CButton color="warning" onClick={() => navigate("/dashboard/companies-profile-update")}>
          Edit
        </CButton>
      </div>

      <div className="row">
        <div className="col-lg-4 col-md-5">
          <CCard className="mb-4 shadow-sm">
            <CCardBody className="text-center">
              <div className="mb-4">
                <img
                  src={formData.logo ? `${BASE_URL}${formData.logo}` : "/default-logo.png"}
                  className="rounded-circle"
                  alt="Company Logo"
                  style={{ width: "150px", height: "150px", objectFit: "cover", border: "2px solid #ddd" }}
                />
              </div>
              <h5>{formData.company || "Company Name"}</h5>
              <h6 className="text-muted">{formData.company_type || "Company Type"}</h6>
              <hr />
              <small className="text-muted d-block mb-1">Address</small>
              <p>{formData.address || "N/A"}</p>
            </CCardBody>
          </CCard>
        </div>

        <div className="col-lg-8 col-md-7">
          <CCard className="shadow-sm">
            <CCardBody>
              <div className="row text-center">
                <div className="col-md-3"><strong>Recruiter</strong><p className="text-muted">{formData.recruiter || "N/A"}</p></div>
                <div className="col-md-3"><strong>Phone</strong><p className="text-muted">{formData.mobile || "N/A"}</p></div>
                <div className="col-md-3"><strong>Email</strong><p className="text-muted">{formData.recruiter_email || "N/A"}</p></div>
                <div className="col-md-3"><strong>City</strong><p className="text-muted">{formData.city || "N/A"}</p></div>
              </div>
              <hr />
              <p className="mt-3" dangerouslySetInnerHTML={{ __html: formData.description }}></p>
            </CCardBody>
          </CCard>
        </div>
      </div>
    </CContainer>
  );
};

export default CompanyProfileDetail;
