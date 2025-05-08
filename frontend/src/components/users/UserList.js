import React, { useState, useEffect } from "react";
import DataTable from "react-data-table-component";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";
import "jspdf-autotable";
import {
  CButton,
  CContainer,
  CSpinner,
  CFormInput,
  CTooltip,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilUserPlus,
  cilPen,
  cilTrash,
  cilDescription,
  cilPrint,
} from "@coreui/icons";
import axiosInstance from "../../utils/axiosInstance";
import AGPModal from "../common/AGPModal";
import Register from "./Register";
import UserUpdate from "./UserUpdate";
import UserDetail from "./UserDetail";
import UserDeleteConfirm from "./UserDeleteConfirm";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const csvHeaders = [
    { label: "Name", key: "name" },
    { label: "Email", key: "email" },
    { label: "User Type", key: "user_type" },
    { label: "Role", key: "role" },
    { label: "Status", key: "is_active" },
  ];

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("api/users/list/");
      const formattedUsers = res.data.map((user) => ({
        ...user,
        name: `${user.first_name} ${user.last_name}`,
      })).sort((a, b) => b.id - a.id);
      setUsers(formattedUsers);
      setFilteredUsers(formattedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const filtered = users.filter((user) =>
      user.name.toLowerCase().includes(filterText.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [filterText, users]);

  const handleAction = (action, user = null) => {
    setModalAction(action);
    setCurrentUser(user);
  };

  const closeModal = () => {
    setModalAction(null);
    setCurrentUser(null);
  };

  const handleUserCreated = () => {
    fetchUsers(); // 🟢 Refresh list from server after creation
    closeModal();
  };

  const handleUpdateUser = () => {
    fetchUsers(); // 🟢 Refresh list from server after update
    closeModal();
  };

  const removeUserFromList = (userId) => {
    setUsers((prev) => prev.filter((user) => user.id !== userId));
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
        fetchUsers(); // 🟢 Refresh after status change
      }
    } catch (error) {
      console.error("Error updating user status:", error);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["#", "Name", "Email", "User Type", "Role", "Status"];
    const tableRows = filteredUsers.map((user, index) => [
      index + 1,
      user.name,
      user.email,
      user.user_type,
      user.role,
      user.is_active ? "Active" : "Inactive",
    ]);
    doc.autoTable({ head: [tableColumn], body: tableRows });
    doc.save("user_list.pdf");
  };

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredUsers.map((user, index) => ({
        "#": index + 1,
        Name: user.name,
        Email: user.email,
        "User Type": user.user_type,
        Role: user.role,
        Status: user.is_active ? "Active" : "Inactive",
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    XLSX.writeFile(workbook, "user_list.xlsx");
  };

  const printTable = () => {
    const printContent = document.getElementById("print-section").innerHTML;
    const printWindow = window.open("", "", "width=900,height=650");
    printWindow.document.write("<html><head><title>User List</title></head><body>");
    printWindow.document.write(printContent);
    printWindow.document.write("</body></html>");
    printWindow.document.close();
    printWindow.print();
  };

  const columns = [
    {
      name: "#",
      selector: (row, index) => index + 1,
      width: "60px",
    },
    {
      name: "Name",
      selector: (row) => row.name,
      sortable: true,
      wrap: true,
    },
    {
      name: "Email",
      selector: (row) => row.email,
      sortable: true,
      wrap: true,
    },
    {
      name: "User Type",
      selector: (row) => row.user_type,
      sortable: true,
    },
    {
      name: "Role",
      selector: (row) => row.role,
      sortable: true,
    },
    {
      name: "Status",
      cell: (row) => (
        <CButton
          size="sm"
          color={row.is_active ? "success" : "danger"}
          onClick={() =>
            handleStatusChange(row.id, row.is_active ? "Inactive" : "Active")
          }
        >
          {row.is_active ? "Active" : "Inactive"}
        </CButton>
      ),
      sortable: true,
    },
    {
      name: "Actions",
      cell: (row) => (
        <>
          <CIcon
            icon={cilPen}
            title="Edit"
            className="text-primary me-2"
            onClick={() => handleAction("update", row)}
            style={{ cursor: "pointer" }}
          />
          <CIcon
            icon={cilTrash}
            title="Delete"
            className="text-danger"
            onClick={() => handleAction("delete", row)}
            style={{ cursor: "pointer" }}
          />
        </>
      ),
    },
  ];

  return (
    <CContainer fluid className="p-3 bg-light">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div className="d-flex gap-2 flex-wrap">
          <CSVLink
            data={filteredUsers}
            headers={csvHeaders}
            filename="user_list.csv"
            className="btn btn-success"
          >
            CSV
          </CSVLink>
          <CButton color="info" onClick={exportExcel}>Excel</CButton>
          <CButton color="danger" onClick={exportPDF}>
            <CIcon icon={cilDescription} className="me-1" />
            PDF
          </CButton>
          <CButton color="secondary" onClick={printTable}>
            <CIcon icon={cilPrint} className="me-1" />
            Print
          </CButton>
        </div>
        <div className="d-flex gap-2">
          <CFormInput
            type="text"
            placeholder="Search by name"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            className="me-2"
          />
          <CTooltip content="Add User" placement="top">
            <CButton color="primary" onClick={() => handleAction("create")}>
              <CIcon icon={cilUserPlus} />
            </CButton>
          </CTooltip>
        </div>
      </div>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <div id="print-section">
          <DataTable
            columns={columns}
            data={filteredUsers}
            pagination
            striped
            responsive
            persistTableHead
          />
        </div>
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
            ? "User Detail"
            : modalAction === "delete"
            ? "Delete User"
            : ""
        }
        size={modalAction === "detail" ? "lg" : ""}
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