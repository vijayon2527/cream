import React, { useEffect, useState } from "react";
import { CContainer, CCard, CCardBody, CButton } from "@coreui/react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../utils/axiosInstance";
import { toast } from "react-toastify";

const notify = (message, type = "error") => toast[type](message);

const CollegeDetail = () => {
  const [formData, setFormData] = useState({
    college: "",
    affiliation: "",
    university: "",
    startedin: "",
    logo: "",
    brief: "",
    head: "",
    address: "",
    phone: "",
    spocemail: "",
  });

  const BASE_URL = "http://127.0.0.1:8000";
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCollegeData = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/profile/");
        if (response.data) {
          setFormData(response.data);
        }
      } catch (err) {
        notify("Error fetching college data.");
      }
    };

    fetchCollegeData();
  }, []);

  return (
    <CContainer>
      <div className="d-flex justify-content-between align-items-center shadow-sm mb-3">
        <h2>College Profile</h2>
        <CButton color="warning" onClick={() => navigate("/dashboard/college-profile-update")}>
          Edit
        </CButton>
      </div>

      <div className="row">
        <div className="col-lg-4 col-md-5">
          <CCard className="mb-4 shadow-sm">
            <CCardBody className="text-center">
              <div className="mb-4">
                <img
                  src={`${BASE_URL}${formData.logo}`}
                  className="rounded-circle"
                  style={{ width: "150px", height: "150px", objectFit: "cover", border: "2px solid #ddd" }}
                />
              </div>
              <h5>{formData.college || "College Name"}</h5>
              <h6 className="text-muted">{formData.university || "University"}</h6>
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
                <div className="col-md-3"><strong>Head / TPO</strong><p className="text-muted">{formData.head || "N/A"}</p></div>
                <div className="col-md-3"><strong>Phone</strong><p className="text-muted">{formData.phone || "N/A"}</p></div>
                <div className="col-md-3"><strong>Email</strong><p className="text-muted">{formData.spocemail || "N/A"}</p></div>
                <div className="col-md-3"><strong>Location</strong><p className="text-muted">{formData.address?.split(",").pop() || "N/A"}</p></div>
              </div>
              <hr />
              <p className="mt-3" dangerouslySetInnerHTML={{ __html: formData.brief }}></p>
            </CCardBody>
          </CCard>
        </div>
      </div>
    </CContainer>
  );
};

export default CollegeDetail;
