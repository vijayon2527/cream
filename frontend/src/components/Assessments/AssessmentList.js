import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import $ from "jquery";
import "datatables.net";
import "datatables.net-dt/css/dataTables.dataTables.css";
import {
  CContainer,
  CTooltip,
  CSpinner,
  CButton,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
import axiosInstance from "../../utils/axiosInstance";
import Modal from "../common/AGPModal";
import CreateAssessment from "./CreateAssessment";
import AssessmentDeleteConfirm from "./AssessmentConfirmDelete";
import UpdateAssessment from "./AssessmentUpdate";

const Assessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [modalAction, setModalAction] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAssessments = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/assessments/assessments/");
        setAssessments(response.data);
      } catch (error) {
        console.error("Error fetching assessments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAssessments();
  }, []);

  useEffect(() => {
    if (assessments.length > 0) {
      const table = $("#assessmentTable").DataTable();
      return () => {
        table.destroy();
      };
    }
  }, [assessments]);

  const handleAssessmentCreated = (newAssessment) => {
    setAssessments((prev) => [newAssessment, ...prev]);
  };

  const handleAssessmentUpdated = (updatedAssessment) => {
    setAssessments((prev) =>
      prev.map((assessment) =>
        assessment.id === updatedAssessment.id ? updatedAssessment : assessment
      )
    );
  };

  const handleAssessmentDeleted = (assessmentId) => {
    setAssessments((prev) => prev.filter((assessment) => assessment.id !== assessmentId));
  };

  const openModal = (action, assessment = null) => {
    setModalAction(action);
    setSelectedAssessment(assessment);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedAssessment(null);
  };

  return (
    <CContainer fluid className="p-3 bg-light">
      <CTooltip content="Add Assessment" placement="top">
        <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
          <CIcon icon={cilUserPlus} />
        </CButton>
      </CTooltip>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <table id="assessmentTable" className="display">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Category</th>
              <th>Timed</th>
              <th>Duration</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assessments.map((assessment, index) => (
              <tr key={assessment.id}>
                <td>{index + 1}</td>
                <td>
                  <span
                    style={{ cursor: "pointer", color: "blue" }}
                    onClick={() => navigate(`/dashboard/questionspaper/${assessment.id}`)}
                  >
                    {assessment.title}
                  </span>
                </td>
                <td>{assessment.category?.name || "Uncategorized"}</td>
                <td>{assessment.is_timed ? "Yes" : "No"}</td>
                <td>{assessment.duration || "N/A"}</td>
                <td>
                  <CIcon
                    icon={cilPen}
                    onClick={() => openModal("update", assessment)}
                    className="text-primary cursor-pointer me-2"
                    title="Update"
                  />
                  <CIcon
                    icon={cilTrash}
                    onClick={() => openModal("delete", assessment)}
                    className="text-danger cursor-pointer"
                    title="Delete"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal
        isOpen={!!modalAction}
        onClose={closeModal}
        title={{
          create: "Create Assessment",
          update: "Update Assessment",
          delete: "Delete Assessment",
        }[modalAction]}
        size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
      >
        {modalAction === "create" && (
          <CreateAssessment onAssessmentCreated={handleAssessmentCreated} onClose={closeModal} />
        )}
        {modalAction === "update" && (
          <UpdateAssessment
            assessment={selectedAssessment}
            onClose={closeModal}
            onAssessmentUpdated={handleAssessmentUpdated}
          />
        )}
        {modalAction === "delete" && (
          <AssessmentDeleteConfirm
            assessment={selectedAssessment}
            onClose={closeModal}
            removeAssessment={handleAssessmentDeleted}
          />
        )}
      </Modal>
    </CContainer>
  );
};

export default Assessments;