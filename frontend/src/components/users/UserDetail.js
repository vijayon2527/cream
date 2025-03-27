import React, { useState, useEffect } from "react";
import { CContainer, CAlert, CSpinner, CCard, CCardBody, CCardHeader } from "@coreui/react";
import axiosInstance from "../../utils/axiosInstance";

const UserDetail = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUserDetail = async () => {
      try {
        const response = await axiosInstance.get(`api/users/detail/${userId}/`);
        setUser(response.data);
      } catch (err) {
        console.error("Error fetching user details:", err);
        setError("Failed to fetch user details.");
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUserDetail();
    }
  }, [userId]);

  return (
    <CContainer>
      {loading ? (
        <div className="text-center">
          <CSpinner color="primary" />
          Loading user details...
        </div>
      ) : error ? (
        <CAlert color="danger">{error}</CAlert>
      ) : (
        user && (
          <>
            <CCardHeader className="bg-primary text-white text-center">
              User Details
            </CCardHeader>
            <CCardBody>
              <p><strong>First Name:</strong> {user.first_name}</p>
              <p><strong>Last Name:</strong> {user.last_name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Password:</strong> ********</p>
              <p><strong>Confirm Password:</strong> ********</p>
              <p><strong>User Type:</strong> {user.user_type || "N/A"}</p>
              <p><strong>Role:</strong> {user.role ? user.role|| "N/A" : "N/A"}</p>
              <p><strong>Status:</strong> {user.is_active ? "Active" : "Inactive"}</p>
              {user.user_type === "COLLEGE" && user.college && (
              <p><strong>College:</strong> {user.college || "N/A"}</p>
              )}
              {user.user_type === "COMPANY" && user.company && (
              <p><strong>Company:</strong> {user.company || "N/A"}</p>
              )}
            </CCardBody>
          </>
        )
      )}
    </CContainer>
  );
};

export default UserDetail;