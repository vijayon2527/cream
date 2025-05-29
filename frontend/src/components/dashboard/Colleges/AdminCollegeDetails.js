import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CContainer,
  CCard,
  CCardBody,
  CSpinner,
  CButton,
  navigate
} from "@coreui/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera } from "@fortawesome/free-solid-svg-icons";
import axiosInstance from "../../../utils/axiosInstance";

const CollegeDetails = () => {
  const { collegeId } = useParams();
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [logoPreview, setLogoPreview] = useState(null);
  const [isEditing, setIsEditing] = useState(false); 

  const BASE_URL = "http://127.0.0.1:8000";
    const navigate = useNavigate();
  

  useEffect(() => {
    const fetchCollegeDetails = async () => {
      try {
        const response = await axiosInstance.get(`/api/instutions/colleges/${collegeId}/`);
        setFormData(response.data);
        setLogoPreview(response.data.logo || null);
      } catch (error) {
        console.error("Error fetching college details:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCollegeDetails();
  }, [collegeId]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setLogoPreview(preview);
      
    }
  };

  if (isLoading) {
    return (
      <CContainer className="text-center py-5">
        <CSpinner color="primary" />
      </CContainer>
    );
  }

  return (
        <CContainer>
          <div className="d-flex justify-content-between align-items-center shadow-sm mb-3">
            <h2>College Details</h2>
            <CButton color="secondary" onClick={() => navigate("/dashboard/colleges-list")}>
              Back
            </CButton>
          </div>
          <div className="row">
            {/* Left - Logo, Name, Address */}
            <div className="col-lg-4 col-md-5">
              <CCard className="mb-4 shadow-sm">
                <CCardBody className="text-center">
                  <div className="text-center mb-4">
                    <div style={{ display: "inline-block", position: "relative" }}>
                      <img
                        src={logoPreview || "https://via.placeholder.com/150"}
                        className="rounded-circle"
                        style={{
                          width: "150px",
                          height: "150px",
                          objectFit: "cover",
                          border: "2px solid #ddd",
                        }}
                        alt="College Logo"
                      />
                      {isEditing && (
                        <>
                          <input
                            type="file"
                            id="logoUpload"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={{ display: "none" }}
                          />
                          <div
                            className="rounded-circle d-flex justify-content-center align-items-center"
                            style={{
                              position: "absolute",
                              bottom: "0",
                              right: "0",
                              backgroundColor: "#fff",
                              padding: "10px",
                              borderRadius: "50%",
                              cursor: "pointer",
                            }}
                            onClick={() => document.getElementById("logoUpload").click()}
                          >
                            <FontAwesomeIcon icon={faCamera} style={{ fontSize: "20px", color: "#555" }} />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
    
                  <h5>{formData.college || "College Name"}</h5>
                  <h6 className="text-muted">{formData.university || "University"}</h6>
                  <hr />
                  <small className="text-muted d-block mb-1">Address</small>
                  <p>{formData.address || "N/A"}</p>
                </CCardBody>
              </CCard>
            </div>
    
            {/* Right - Info Panel */}
            <div className="col-lg-8 col-md-7">
              <CCard className="shadow-sm">
                <CCardBody>
                  <div className="row text-center">
                    <div className="col-md-3">
                      <strong>Head / TPO</strong>
                      <p className="text-muted">{formData.head || "N/A"}</p>
                    </div>
                    <div className="col-md-3">
                      <strong>Phone</strong>
                      <p className="text-muted">{formData.phone || "N/A"}</p>
                    </div>
                    <div className="col-md-3">
                      <strong>Email</strong>
                      <p className="text-muted">{formData.spocemail || "N/A"}</p>
                    </div>
                    <div className="col-md-3">
                      <strong>Location</strong>
                      <p className="text-muted">{formData.address?.split(',').pop() || "N/A"}</p>
                    </div>
                  </div>
                  <hr />
                  <p><strong>Brief:</strong></p>
                  <p className="mt-3">{formData.brief || "Brief about the college will be shown here."}</p>
                </CCardBody>
              </CCard>
            </div>
          </div>
        </CContainer>
      );
    };

export default CollegeDetails;
