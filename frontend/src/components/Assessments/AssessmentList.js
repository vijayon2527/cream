// import React, { useEffect, useState } from "react";
// import $ from "jquery";
// import "datatables.net";
// import "datatables.net-dt/css/dataTables.dataTables.css";
// import {
//   CContainer,
//   CTooltip,
//   CSpinner,
//   CButton,
//   CTableDataCell,
// } from "@coreui/react";
// import CIcon from "@coreui/icons-react";
// import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
// import axiosInstance from "../../utils/axiosInstance";
// import Modal from "../common/AGPModal";
// import CreateAssessment from "./CreateAssessment";
// import AssessmentConfirmDelete from "./AssessmentConfirmDelete";
// import AssessmentUpdate from "./AssessmentUpdate";

// const Assessments = () => {
//   const [assessments, setAssessments] = useState([]);
//   const [selectedAssessment, setSelectedAssessment] = useState(null);
//   const [modalAction, setModalAction] = useState(null);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const fetchAssessments = async () => {
//       setLoading(true);
//       try {
//         const response = await axiosInstance.get("/api/assessments/assessments/");
//         setAssessments(response.data);
//       } catch (error) {
//         console.error("Error fetching assessments:", error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchAssessments();
//   }, []);

//   useEffect(() => {
//     if (assessments.length > 0) {
//       const table = $("#assessmentTable").DataTable();
//       return () => {
//         table.destroy();
//       };
//     }
//   }, [assessments]);

//   const handleAssessmentCreated = (newAssessment) => {
//     setAssessments((prev) => [newAssessment, ...prev]);
//   };

//   const handleAssessmentUpdated = (updatedAssessment) => {
//     setAssessments((prev) =>
//       prev.map((assessment) =>
//         assessment.id === updatedAssessment.id ? updatedAssessment : assessment
//       )
//     );
//   };

//   const handleAssessmentDeleted = (assessmentId) => {
//     setAssessments((prev) => prev.filter((assessment) => assessment.id !== assessmentId));
//   };

//   const openModal = (action, assessment = null) => {
//     setModalAction(action);
//     setSelectedAssessment(assessment);
//   };

//   const closeModal = () => {
//     setModalAction(null);
//     setSelectedAssessment(null);
//   };

//   return (
//     <CContainer fluid className="p-3 bg-light">
//       <CTooltip content="Add Assessment" placement="top">
//         <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
//           <CIcon icon={cilUserPlus} />
//         </CButton>
//       </CTooltip>

//       {loading ? (
//         <div className="d-flex justify-content-center p-4">
//           <CSpinner color="primary" />
//         </div>
//       ) : (
//         <table id="assessmentTable" className="display">
//           <thead>
//             <tr>
//               <th>#</th>
//               <th>Title</th>
//               <th>Category</th>
//               <th>Assigned To</th> {/* New column added */}
//               <th>Timed</th>
//               <th>Duration</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {assessments.map((assessment, index) => (
//               <tr key={assessment.id}>
//                 <td>{index + 1}</td>
//                 <td>{assessment.title}</td>
//                 <td>{assessment.category?.name || "Uncategorized"}</td> {/* Adjusted for category details */}
//                 <td>{assessment.assigned_to.college || "Not Assigned"}</td> {/* Adjusted for assigned college */}
//                 <td>{assessment.is_timed ? "Yes" : "No"}</td>
//                 <td>{assessment.duration || "N/A"}</td>
//                 <td>
//                   <CIcon
//                     icon={cilPen}
//                     onClick={() => openModal("update", assessment)}
//                     className="text-primary cursor-pointer me-2"
//                     title="Update"
//                   />
//                   <CIcon
//                     icon={cilTrash}
//                     onClick={() => openModal("delete", assessment)}
//                     className="text-danger cursor-pointer"
//                     title="Delete"
//                   />
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}

//       <Modal
//         isOpen={!!modalAction}
//         onClose={closeModal}
//         title={{
//           create: "Create Assessment",
//           update: "Update Assessment",
//           delete: "Delete Assessment",
//         }[modalAction]}
//         size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
//       >
//         {modalAction === "create" && (
//           <CreateAssessment onAssessmentCreated={handleAssessmentCreated} onClose={closeModal} />
//         )}
//         {modalAction === "update" && (
//           <AssessmentUpdate
//             assessment={selectedAssessment}
//             onClose={closeModal}
//             onAssessmentUpdated={handleAssessmentUpdated}
//           />
//         )}
//         {modalAction === "delete" && (
//           <AssessmentConfirmDelete
//             assessment={selectedAssessment}
//             onClose={closeModal}
//             removeAssessment={handleAssessmentDeleted}
//           />
//         )}
//       </Modal>
//     </CContainer>
//   );
// };

// export default Assessments;


import React, { useEffect, useState } from "react";
import $ from "jquery";
import "datatables.net";
import "datatables.net-dt/css/dataTables.dataTables.css";
import {
  CContainer,
  CTooltip,
  CSpinner,
  CButton,
  CModal,
  CModalHeader,
  CModalBody,
  CModalTitle
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
import axiosInstance from "../../utils/axiosInstance";
import CreateAssessment from "./CreateAssessment";
import AssessmentConfirmDelete from "./AssessmentConfirmDelete";
import AssessmentUpdate from "./AssessmentUpdate";
import QuestionPaper from "./QuestionPaper"; // Import QuestionPaper component

const Assessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false); // State for question modal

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

  const openModal = (action, assessment = null) => {
    setModalAction(action);
    setSelectedAssessment(assessment);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedAssessment(null);
  };

  const openQuestionModal = (assessment) => {
    setSelectedAssessment(assessment);
    setShowQuestionModal(true);
  };

  const closeQuestionModal = () => {
    setSelectedAssessment(null);
    setShowQuestionModal(false);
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
              <th>Assigned To</th>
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
                    onClick={() => openQuestionModal(assessment)} // Open modal on click
                  >
                    {assessment.title}
                  </span>
                </td>
                <td>{assessment.category?.name || "Uncategorized"}</td>
                <td>{assessment.assigned_to ? assessment.assigned_to.college : "Not Assigned"}</td>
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

      {/* Assessment CRUD Modals */}
      <CModal visible={!!modalAction} onClose={closeModal}>
        <CModalHeader closeButton>
          <CModalTitle>
            {modalAction === "create" && "Create Assessment"}
            {modalAction === "update" && "Update Assessment"}
            {modalAction === "delete" && "Delete Assessment"}
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          {modalAction === "create" && (
            <CreateAssessment onAssessmentCreated={setAssessments} onClose={closeModal} />
          )}
          {modalAction === "update" && (
            <AssessmentUpdate assessment={selectedAssessment} onClose={closeModal} />
          )}
          {modalAction === "delete" && (
            <AssessmentConfirmDelete assessment={selectedAssessment} onClose={closeModal} />
          )}
        </CModalBody>
      </CModal>

      {/* Question Paper Modal */}
      <CModal visible={showQuestionModal} onClose={closeQuestionModal} size="lg">
        <CModalHeader closeButton>
          <CModalTitle>Questions for {selectedAssessment?.title}</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {selectedAssessment && <QuestionPaper assessmentId={selectedAssessment.id} />}
        </CModalBody>
      </CModal>
    </CContainer>
  );
};

export default Assessments;
