// import React, { useEffect, useState } from "react";
// import $ from "jquery";
// import "datatables.net";
// import "datatables.net-dt/css/dataTables.dataTables.css";
// import {
//   CContainer,
//   CTooltip,
//   CSpinner,
//   CButton,
// } from "@coreui/react";
// import CIcon from "@coreui/icons-react";
// import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
// import CreateCollege from "./CreateCollege";
// import CollegeUpdate from "./CollegeUpdate";
// import CollegeDeleteConfirm from "./CollegeDeleteConfirm";
// import axiosInstance from "../../../utils/axiosInstance";
// import Modal from "../../common/AGPModal";
// const CollegeList = () => {
//   const [colleges, setColleges] = useState([]);
//   const [selectedCollege, setSelectedCollege] = useState(null);
//   const [modalAction, setModalAction] = useState(null);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const fetchColleges = async () => {
//       setLoading(true);
//       try {
//         const response = await axiosInstance.get("api/instutions/colleges/");
//         setColleges(response.data);
//       } catch (error) {
//         console.error("Error fetching colleges:", error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchColleges();
//   }, []);

//   useEffect(() => {
//     if (colleges.length > 0) {
//       const table = $("#collegeTable").DataTable();
//       return () => {
//         table.destroy();
//       };
//     }
//   }, [colleges]);

//   const handleCollegeCreated = (newCollege) => {
//     setColleges((prev) => [newCollege, ...prev]);
//   };

//   const handleCollegeUpdated = (updatedCollege) => {
//     setColleges((prev) =>
//       prev.map((college) => (college.id === updatedCollege.id ? updatedCollege : college))
//     );
//   };

//   const handleCollegeDeleted = (collegeId) => {
//     setColleges((prev) => prev.filter((college) => college.id !== collegeId));
//   };

//   const openModal = (action, college = null) => {
//     setModalAction(action);
//     setSelectedCollege(college);
//   };

//   const closeModal = () => {
//     setModalAction(null);
//     setSelectedCollege(null);
//   };

//   return (
//     <CContainer fluid className="p-3 bg-light">
//       <CTooltip content="Add a College" placement="top">
//         <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
//           <CIcon icon={cilUserPlus} />
//         </CButton>
//       </CTooltip>

//       {loading ? (
//         <div className="d-flex justify-content-center p-4">
//           <CSpinner color="primary" />
//         </div>
//       ) : (
//         <table id="collegeTable" className="display">
//           <thead>
//             <tr>
//               <th>#</th>
//               <th>Name</th>
//               <th>College ID</th>
//               <th>Type</th>
//               <th>University</th>
//               <th>City</th>
//               <th>State</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {colleges.map((college, index) => (
//               <tr key={college.id}>
//                 <td>{index + 1}</td>
//                 <td>{college.college}</td>
//                 <td>{college.collegeid}</td>
//                 <td>{college.collegetype}</td>
//                 <td>{college.university}</td>
//                 <td>{college.city}</td>
//                 <td>{college.state}</td>
//                 <td>
//                   <CIcon
//                     icon={cilPen}
//                     onClick={() => openModal("update", college)}
//                     className="text-primary cursor-pointer me-2"
//                     title="Update"
//                   />
//                   <CIcon
//                     icon={cilTrash}
//                     onClick={() => openModal("delete", college)}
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
//           create: "Create College",
//           update: "Update College",
//           delete: "Delete College",
//         }[modalAction]}
//         size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
//       >
//         {modalAction === "create" && (
//           <CreateCollege onCollegeCreated={handleCollegeCreated} onClose={closeModal} colleges={colleges} />
//         )}
//         {modalAction === "update" && (
//           <CollegeUpdate
//             collegeId={selectedCollege?.id}
//             onClose={closeModal}
//             onCollegeUpdated={handleCollegeUpdated}
//             colleges={colleges}
//           />
//         )}
//         {modalAction === "delete" && (
//           <CollegeDeleteConfirm
//             college={selectedCollege}
//             onClose={closeModal}
//             removeCollege={handleCollegeDeleted}
//           />
//         )}
//       </Modal>
//     </CContainer>
//   );
// };

// export default CollegeList;





import React, { useEffect, useState } from "react";
import $ from "jquery";
import "datatables.net";
import "datatables.net-dt/css/dataTables.dataTables.css";
import {
  CContainer,
  CTooltip,
  CSpinner,
  CButton,
  CPopover,
  CTableDataCell,  // ✅ Import added to fix error
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash } from "@coreui/icons";
import CreateCollege from "./CreateCollege";
import CollegeUpdate from "./CollegeUpdate";
import CollegeDeleteConfirm from "./CollegeDeleteConfirm";
import axiosInstance from "../../../utils/axiosInstance";
import Modal from "../../common/AGPModal";

const CollegeList = () => {
  const [colleges, setColleges] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchColleges = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("api/instutions/colleges/");
        setColleges(response.data);
      } catch (error) {
        console.error("Error fetching colleges:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, []);

  useEffect(() => {
    if (colleges.length > 0) {
      const table = $("#collegeTable").DataTable();
      return () => {
        table.destroy();
      };
    }
  }, [colleges]);

  const handleCollegeCreated = (newCollege) => {
    setColleges((prev) => [newCollege, ...prev]);
  };

  const handleCollegeUpdated = (updatedCollege) => {
    setColleges((prev) =>
      prev.map((college) => (college.id === updatedCollege.id ? updatedCollege : college))
    );
  };

  const handleCollegeDeleted = (collegeId) => {
    setColleges((prev) => prev.filter((college) => college.id !== collegeId));
  };

  const openModal = (action, college = null) => {
    setModalAction(action);
    setSelectedCollege(college);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedCollege(null);
  };

  return (
    <CContainer fluid className="p-3 bg-light">
      <CTooltip content="Add a College" placement="top">
        <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
          <CIcon icon={cilUserPlus} />
        </CButton>
      </CTooltip>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <table id="collegeTable" className="display">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>College ID</th>
              <th>Type</th>
              <th>University</th>
              <th>City</th>
              <th>Courses</th> {/* ✅ New Courses Column */}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {colleges.map((college, index) => (
              <tr key={college.id}>
                <td>{index + 1}</td>
                <td>{college.college}</td>
                <td>{college.collegeid}</td>
                <td>{college.collegetype}</td>
                <td>{college.university}</td>
                <td>{college.city}</td>

                {/* ✅ Scrollable Courses with Tooltip */}
                <CTableDataCell>
                  {college.courses && college.courses.length > 0 ? (
                    <CTooltip
                      content={
                        <div style={{ maxWidth: "200px", textAlign: "left" }}>
                          <strong>Courses:</strong>
                          <ul style={{ paddingLeft: "15px" }}>
                            {college.courses.map((course) => (
                              <li key={course.id}>{course.name}</li>
                            ))}
                          </ul>
                        </div>
                      }
                      placement="top"
                    >
                      <div
                        style={{
                          maxHeight: "100px",
                          maxWidth: "250px",
                          overflow: "auto",
                          whiteSpace: "nowrap",
                          scrollbarWidth: "thin",  // For Firefox
                          msOverflowStyle: "none", // For Edge
                          cursor: "pointer",
                        }}
                      >
                        {college.courses.map((course) => (
                          <span
                            key={course.id}
                            style={{
                              display: "inline-block",
                              marginRight: "8px",
                              marginBottom: "4px",
                              border: "1px solid #ddd",
                              padding: "4px 8px",
                              borderRadius: "4px",
                              backgroundColor: "#f1f1f1",
                            }}
                          >
                            {course.name}
                          </span>
                        ))}
                      </div>
                    </CTooltip>
                  ) : (
                    "No Courses"
                  )}
                </CTableDataCell>

                <td>
                  <CIcon
                    icon={cilPen}
                    onClick={() => openModal("update", college)}
                    className="text-primary cursor-pointer me-2"
                    title="Update"
                  />
                  <CIcon
                    icon={cilTrash}
                    onClick={() => openModal("delete", college)}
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
          create: "Create College",
          update: "Update College",
          delete: "Delete College",
        }[modalAction]}
        size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
      >
        {modalAction === "create" && (
          <CreateCollege onCollegeCreated={handleCollegeCreated} onClose={closeModal} colleges={colleges} />
        )}
        {modalAction === "update" && (
          <CollegeUpdate
            collegeId={selectedCollege?.id}
            onClose={closeModal}
            onCollegeUpdated={handleCollegeUpdated}
            colleges={colleges}
          />
        )}
        {modalAction === "delete" && (
          <CollegeDeleteConfirm
            college={selectedCollege}
            onClose={closeModal}
            removeCollege={handleCollegeDeleted}
          />
        )}
      </Modal>
    </CContainer>
  );
};

export default CollegeList;
