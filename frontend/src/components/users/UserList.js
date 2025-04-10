import React, { useState, useEffect } from "react";
import $ from "jquery";
import "datatables.net";
import "datatables.net-dt/css/dataTables.dataTables.css";
import {
  CContainer,
  CTooltip,
  CSpinner,
  CButton,
  CFormSelect,
  CTableDataCell,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
import Register from "./Register";
import UserUpdate from "./UserUpdate";
import UserDetail from "./UserDetail";
import UserDeleteConfirm from "./UserDeleteConfirm";
import axiosInstance from "../../utils/axiosInstance";
import AGPModal from "../common/AGPModal";
import RoleWrapper from "../common/RoleWrapper";
import Roles from "../common/Roles";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("api/users/list/");
        setUsers(response.data);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    let table;
  
    if (users.length > 0) {
      if ($.fn.dataTable.isDataTable("#userTable")) {
        $("#userTable").DataTable().destroy();
      }
  
      table = $("#userTable").DataTable();
    }
  
    return () => {
      if (table) table.destroy();
    };
  }, [users]);
  

  const handleUserCreated = (newUser) => {
    setUsers((prevUsers) => [newUser, ...prevUsers]);
  };

  const handleUpdateUser = (updatedUser) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) => (user.id === updatedUser.id ? updatedUser : user))
    );
  };

  const removeUserFromList = (userId) => {
    setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
  };

  const handleAction = (action, user = null) => {
    setModalAction(action);
    setCurrentUser(user);
  };

  const closeModal = () => {
    setModalAction(null);
    setCurrentUser(null);
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      const isActive = newStatus === "Active";
      const confirmChange = window.confirm(
        `Are you sure you want to mark this user as ${isActive ? "Active" : "Inactive"}?`
      );
      if (confirmChange) {
        await axiosInstance.patch(`api/users/activate-deactivate/${userId}/`, {
          is_active: isActive,
        });
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.id === userId ? { ...user, is_active: isActive } : user
          )
        );
      }
    } catch (error) {
      console.error("Error updating user status:", error);
    }
  };

  return (
    <CContainer fluid className="p-3 bg-light">
      <RoleWrapper requiredRole={Roles.SUPER_ADMIN}>
        <CTooltip content="Add User" placement="top">
          <CButton
            color="primary"
            onClick={() => handleAction("create")}
            className="mb-3 float-end"
          >
            <CIcon icon={cilUserPlus} />
          </CButton>
        </CTooltip>
      </RoleWrapper>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <table id="userTable" className="display">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>User Type</th>
              <th>Role</th>
              <RoleWrapper requiredRole={Roles.SUPER_ADMIN}>
                <th>Status</th>
              </RoleWrapper>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user.id}>
                <td>{index + 1}</td>
                <td>
                  <a
                    href="#"
                    onClick={() => handleAction("detail", user)}
                    style={{ color: "#007bff", textDecoration: "none" }}
                  >
                    {user.first_name} {user.last_name}
                  </a>
                </td>
                <td>{user.email}</td>
                <td>{user.user_type || "N/A"}</td>
                <td>{user.role || "N/A"}</td>

                <RoleWrapper requiredRole={Roles.SUPER_ADMIN}>
                  <td>
                    <CFormSelect
                      value={user.is_active ? "Active" : "Inactive"}
                      onChange={(e) => handleStatusChange(user.id, e.target.value)}
                      aria-label="User Status"
                      style={{
                        backgroundColor: user.is_active ? "#28a745" : "#dc3545",
                        color: "white",
                        padding: "5px 10px",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </CFormSelect>
                  </td>
                </RoleWrapper>

                <td>
                  <RoleWrapper requiredRole={Roles.SUPER_ADMIN}>
                    <CIcon
                      icon={cilPen}
                      onClick={() => handleAction("update", user)}
                      style={{ fontSize: "20px", color: "blue", cursor: "pointer", marginRight: "10px" }}
                      title="Update"
                    />
                  </RoleWrapper>
                  <RoleWrapper requiredRole={Roles.SUPER_ADMIN}>
                    <CIcon
                      icon={cilTrash}
                      onClick={() => handleAction("delete", user)}
                      style={{ fontSize: "20px", color: "red", cursor: "pointer" }}
                      title="Delete"
                    />
                  </RoleWrapper>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <AGPModal
        isOpen={modalAction !== null}
        onClose={closeModal}
        title={
          modalAction === "create"
            ? "Register User"
            : modalAction === "update"
            ? "Update User"
            : modalAction === "detail"
            // ? "User Detail"
            // : modalAction === "delete"
            // ? "Delete User"
            // : ""
        }
      >
        {modalAction === "create" && (
          <Register onUserCreated={handleUserCreated} onClose={closeModal} />
        )}
        {modalAction === "update" && (
          <UserUpdate
            userId={currentUser?.id}
            onClose={closeModal}
            onUserUpdated={handleUpdateUser}
          />
        )}
        {modalAction === "detail" && <UserDetail userId={currentUser?.id} />}
        {modalAction === "delete" && (
          <UserDeleteConfirm
            user={currentUser}
            onClose={closeModal}
            removeUser={removeUserFromList}
          />
        )}
      </AGPModal>
    </CContainer>
  );
};

export default UserList;