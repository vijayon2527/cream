import React, { useEffect, useState } from "react";
import {
  CContainer,
  CTooltip,
  CSpinner,
  CButton,
  CFormInput,
  CRow,
  CCol,
  CCard,
  CCardHeader,
  CCardBody,
  CFormTextarea,
  CFormCheck,
  CFormLabel,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilUserPlus,
  cilPen,
  cilTrash,
  cilPrint,
  cilDescription,
  cilSpreadsheet,
  cilSearch,
  cilArrowThickLeft,
  cilPlus,
} from "@coreui/icons";
import { CSVLink } from "react-csv";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import DataTable from "react-data-table-component";
import axiosInstance from "../../utils/axiosInstance";
import Modal from "../common/AGPModal";
import CreateAssessment from "./CreateAssessment";
import UpdateAssessment from "./AssessmentUpdate";
import AssessmentDeleteConfirm from "./AssessmentConfirmDelete";
import UpdateQuestion from "./UpdateQuestion";
import ConfirmDeleteQuestion from "./ConfirmDeleteQuestion";
import Select from "react-select";
import { toast } from "react-toastify";
import CreateQuestion from "./CreateQuestion ";

const notify = (msg) => toast(msg);

const Assessments = () => {
  // view: "list" for assessments table; "question-paper" for questions view.
  const [view, setView] = useState("list");
  const [assessmentId, setAssessmentId] = useState(null);

  // Assessment list states
  const [assessments, setAssessments] = useState([]);
  const [filteredAssessments, setFilteredAssessments] = useState([]);
  const [search, setSearch] = useState("");
  const [modalAction, setModalAction] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [loading, setLoading] = useState(false);

  // Question paper states
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [questionPaperId, setQuestionPaperId] = useState("");
  const [subject, setSubject] = useState("");
  const [recruiter, setRecruiter] = useState("");
  const [assignedColleges, setAssignedColleges] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  const [showCreateQuestionModal, setShowCreateQuestionModal] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleModalClose = () => {
    setShowCreateQuestionModal(false);  
    setIsCreateModalOpen(false);         
    setIsEditModalOpen(false);            
    setIsDeleteModalOpen(false);          
    setShowModal(false);                  
    setModalAction(null);                 
    setSelectedAssessment(null);         
    setSelectedQuestion(null);            
  };
  


  // When in list view, fetch assessments
  useEffect(() => {
    if (view === "list") {
      fetchAssessments();
    }
  }, [view]);

  // Update filtered assessments based on search term
  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = assessments.filter((item) =>
      (item.title || "").toLowerCase().includes(lowerSearch)
    );
    setFilteredAssessments(filtered);
  }, [search, assessments]);

  const fetchAssessments = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("/api/assessments/assessments/");
      const data = Array.isArray(response.data) ? response.data : [];
      setAssessments(data);
      setFilteredAssessments(data);
    } catch (error) {
      console.error("Error fetching assessments:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestionPaper = async (id) => {
    setLoading(true);
    try {
      const qRes = await axiosInstance.get(`/api/assessments/questions/${id}`);
      const detailsRes = await axiosInstance.get(`/api/assessments/assessments/${id}/`);
      setQuestions(qRes.data);
      const initialAnswers = {};
      qRes.data.forEach((q) => {
        const correct = q.options.find((o) => o.is_correct);
        if (correct) initialAnswers[q.id] = correct.id;
      });
      setAnswers(initialAnswers);
      setQuestionPaperId(detailsRes.data.question_paper_id);
      setSubject(detailsRes.data.subject);
      setRecruiter(detailsRes.data.created_by.first_name);
    } catch (error) {
      console.error("Error loading question paper:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchColleges = () => {
    axiosInstance
      .get("/api/instutions/colleges/")
      .then((res) => setColleges(res.data))
      .catch((err) => console.error("Colleges fetch error", err));
  };

  const fetchCoursesByColleges = (ids) => {
    if (!ids.length) return;
    axiosInstance
      .get(`/api/assessments/assessments/courses-by-college/?college_id=${ids.join(",")}`)
      .then((res) => setCourses(res.data))
      .catch(() => setCourses([]));
  };

  const showQuestionPaper = async (id) => {
    setAssessmentId(id);
    setView("question-paper");
    await fetchQuestionPaper(id);
    fetchColleges();
  };

  const goBack = () => {
    setView("list");
    setAssessmentId(null);
    setQuestions([]);
  };

  // Modal handlers for assessments
  const openModal = (action, assessment = null) => {
  setModalAction(action);
  setSelectedAssessment(assessment);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedAssessment(null);
  };

  // Modal handlers for questions
  const openCreateModal = () => setIsCreateModalOpen(true);
  const openEditModal = (q) => {
    setSelectedQuestion(q);
    setIsEditModalOpen(true);
  };
  const openDeleteModal = (q) => {
    setSelectedQuestion(q);
    setIsDeleteModalOpen(true);
  };
  const closeQModal = () => {
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setSelectedQuestion(null);
  };

  // Assessment create/update/delete handlers
  const handleAssessmentCreated = (newAssessment) => {
    setAssessments((prev) => [newAssessment, ...prev]);
    closeModal();
  };

  const handleAssessmentUpdated = (updatedAssessment) => {
    setAssessments((prev) =>
      prev.map((a) => (a.id === updatedAssessment.id ? updatedAssessment : a))
    );
    closeModal();
  };

  const handleAssessmentDeleted = (id) => {
    setAssessments((prev) => prev.filter((a) => a.id !== id));
    closeModal();
  };

  // Handler for updating assignment of colleges/courses
  const handleUpdateAssessment = () => {
    if (!assignedColleges.length)
      return notify("Select a college!");
    const data = {
      subject,
      assigned_to: assignedColleges.map((c) => c.value),
      courses: selectedCourses.map((c) => c.value),
    };
    axiosInstance
      .patch(`/api/assessments/assessments/${assessmentId}/`, data)
      .then(() => {
        notify("Assessment updated");
        setAssignedColleges([]);
        setSelectedCourses([]);
      })
      .catch(() => notify("Update failed"));
  };

  // Handlers for question answers
  const handleAnswerChange = (qid, oid) => {
    setAnswers((prev) => ({ ...prev, [qid]: oid }));
  };

  const handleTextAnswerChange = (qid, val) => {
    setAnswers((prev) => ({ ...prev, [qid]: val }));
  };

  // Handler for deleting a question
  const handleDeleteQuestion = (qid) => {
    setQuestions((prev) => prev.filter((q) => q.id !== qid));
    notify("Question deleted!");
  };
  
  const handleQuestionCreated = (newQuestion) => {
    setQuestions((prev) => [...prev, newQuestion]);
    closeQModal(); // Close the modal after creation
  };
  

  // ----- Export Functions -----
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredAssessments);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Assessments");
    XLSX.writeFile(workbook, "assessments.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Assessments", 14, 10);
    // Only Title, Subject, Time (Yes/No), Duration
    const tableColumn = ["#", "Title", "Subject", "Time", "Duration"];
    const tableRows = filteredAssessments.map((item, index) => [
      index + 1,
      item.title,
      item.subject,
      item.is_timed ? "Yes" : "No",
      item.duration,
    ]);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });
    doc.save("assessments.pdf");
  };

  const printTable = () => {
    const content = document.getElementById("printable-area").innerHTML;
    const win = window.open();
    win.document.write(<html><head><title>Print</title></head><body>${content}</body></html>);
    win.document.close();
    win.print();
  };

  // DataTable columns for assessments list view
  const assessmentColumns = [
    { name: "#", selector: (_, index) => index + 1, width: "60px" },
    {
      name: "Title",
      selector: (row) => row.title,
      sortable: true,
      cell: (row) => (
        <span className="text-primary" style={{ cursor: "pointer" }} onClick={() => showQuestionPaper(row.id)}>
          {row.title}
        </span>
      ),
    },
    { name: "Subject", selector: (row) => row.subject, sortable: true },
    { name: "Time", selector: (row) => (row.is_timed ? "Yes" : "No"), sortable: true },
    { name: "Duration", selector: (row) => row.duration, sortable: true },
    {
      name: "Actions",
      cell: (row) => (
        <>
          <CIcon
            icon={cilPen}
            className="text-primary me-2 cursor-pointer"
            title="Edit"
            onClick={() => openModal("update", row)}
          />
          <CIcon
            icon={cilTrash}
            className="text-danger cursor-pointer"
            title="Delete"
            onClick={() => openModal("delete", row)}
          />
        </>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
  ];

  // CSV export headers for assessments
  const csvHeaders = [
    { label: "Title", key: "title" },
    { label: "Subject", key: "subject" },
    { label: "Time", key: "is_timed", formatter: (row) => (row.is_timed ? "Yes" : "No") },
    { label: "Duration", key: "duration" },
  ];

  // Custom sub-header: Only render in list view
  const customHeader = view === "list" && (
    <CRow className="mb-3 align-items-center justify-content-between">
      <CCol md={6} className="d-flex gap-2 flex-wrap align-items-center">
        <CSVLink
          data={filteredAssessments || []}
          headers={csvHeaders}
          filename={"assessments.csv"}
          className="btn btn-success btn-sm"
        >
          <CIcon icon={cilSpreadsheet} className="me-1" />
          CSV
        </CSVLink>
        <CButton color="info" size="sm" onClick={exportToExcel}>
          <CIcon icon={cilSpreadsheet} className="me-1" />
          Excel
        </CButton>
        <CButton color="danger" size="sm" onClick={exportPDF}>
          <CIcon icon={cilDescription} className="me-1" />
          PDF
        </CButton>
        <CButton color="secondary" size="sm" onClick={printTable}>
          <CIcon icon={cilPrint} className="me-1" />
          Print
        </CButton>
      </CCol>
      <CCol md={6} className="d-flex justify-content-end align-items-center gap-2">
        <CFormInput
          type="text"
          placeholder="Search by Title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-control form-control-sm"
        />
        <CTooltip content="Add Assessment" placement="top">
          <CButton color="primary" size="sm" onClick={() => openModal("create")}>
            <CIcon icon={cilUserPlus} />
          </CButton>
        </CTooltip>
      </CCol>
    </CRow>
  );

  if (loading)
    return (
      <div className="text-center p-4">
        <CSpinner color="primary" />
      </div>
    );

  return (
    <CContainer fluid className="p-3 bg-light">
      {view === "list" ? (
        <>
          {customHeader}
          <div id="printable-area">
            <DataTable
              columns={assessmentColumns}
              data={filteredAssessments}
              pagination
              responsive
              striped
              highlightOnHover
              persistTableHead
            />
          </div>

          <Modal
            isOpen={!!modalAction}
            onClose={closeModal}
            title={{
              create: "Create Assessment",
              update: "Update Assessment",
              delete: "Delete Assessment",
            }[modalAction]}
            size="lg"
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
        </>
      ) : (
        <>
          <CButton color="secondary" onClick={goBack} className="mb-3">
            <CIcon icon={cilArrowThickLeft} className="me-2" />
            Back to Assessments
          </CButton>
          <h5>
            QP: <b>{questionPaperId || "Not Available..."}</b>
          </h5>
          <CRow className="mb-3">
            <CCol className="text-end">
              <CButton color="primary" onClick={openCreateModal}>
                <CIcon icon={cilPlus} /> Add Question
              </CButton>
            </CCol>
          </CRow>
          <CRow>
            <CCol md={5}>
              <CFormLabel>Subject</CFormLabel>
              <CFormInput value={subject?.trim() || "N/A"} readOnly placeholder="Subject" />
            </CCol>
            <CCol md={5}>
              <CFormLabel>Recruiter</CFormLabel>
              <CFormInput value={recruiter?.trim() || "N/A"} readOnly placeholder="Recruiter" />
            </CCol>
          </CRow>
          <CRow className="align-items-end mb-3">
            <CCol xs={5}>
              <label>
                <b>Select College</b>
              </label>
              <Select
                isMulti={false}
                options={colleges.map((c) => ({ value: c.id, label: c.college }))}
                value={assignedColleges}
                onChange={(selected) => {
                  const option = selected ? [selected] : [];
                  setAssignedColleges(option);
                  fetchCoursesByColleges(option.map((c) => c.value));
                }}
                placeholder="Select College"
              />
            </CCol>
            <CCol xs={5}>
              <label>
                <b>Available Courses</b>
              </label>
              <Select
                isMulti
                options={courses.map((c) => ({ value: c.id, label: c.name }))}
                value={selectedCourses}
                onChange={setSelectedCourses}
                placeholder="Select Courses"
              />
            </CCol>
            <CCol xs={2}>
              <CButton color="success" onClick={handleUpdateAssessment} className="w-100">
                Submit
              </CButton>
            </CCol>
          </CRow>

          <CCard>
            <CCardHeader className="bg-primary text-white">Questions</CCardHeader>
            <CCardBody>
              {questions.length === 0 ? (
                <div>No questions available</div>
              ) : (
                questions.map((q, i) => (
                  <CCard key={q.id} className="mb-4">
                    <CCardBody>
                      <CRow>
                        <CCol xs={9}>
                          <h5>{i + 1}. {q.content}</h5>
                          <p className="text-muted">Points: {q.points}</p>
                          {q.question_type === "mcq" ? (
                            q.options.map((o) => (
                              <CFormCheck
                                key={o.id}
                                type="radio"
                                name={`question_${q.id}`}
                                label={o.text}
                                checked={answers[q.id] === o.id}
                                onChange={() => handleAnswerChange(q.id, o.id)}
                              />
                            ))
                          ) : (
                            <CFormTextarea
                              value={answers[q.id] || ""}
                              onChange={(e) => handleTextAnswerChange(q.id, e.target.value)}
                              placeholder="Type your answer..."
                            />
                          )}
                        </CCol>
                        <CCol xs={3} className="text-end">
                          <CButton color="info" className="me-2" onClick={() => openEditModal(q)}>
                            <CIcon icon={cilPen} />
                          </CButton>
                          <CButton color="danger" onClick={() => openDeleteModal(q)}>
                            <CIcon icon={cilTrash} />
                          </CButton>
                        </CCol>
                      </CRow>
                    </CCardBody>
                  </CCard>
                ))
              )}
            </CCardBody>
          </CCard>

          <Modal isOpen={isCreateModalOpen} visible={showModal} onClose={() => setShowModal(false)} title="Create Question" size="lg">
          <CreateQuestion
          assessmentId={assessmentId}
          fetchQuestionPaper={fetchQuestionPaper}
          onClose={handleModalClose}
          onQuestionCreated={(newQuestion) => {
            console.log("Question created:", newQuestion);
          }}
        />

          </Modal>
          <Modal isOpen={isEditModalOpen} onClose={closeQModal} title="Edit Question" size="lg">
            <UpdateQuestion question={selectedQuestion} onClose={closeQModal} onUpdate={() => fetchQuestionPaper(assessmentId)} />
          </Modal>
          <Modal isOpen={isDeleteModalOpen} onClose={closeQModal} title="Delete Question" size="sm">
            <ConfirmDeleteQuestion question={selectedQuestion} onClose={closeQModal} removeQuestion={handleDeleteQuestion} />
          </Modal>
        </>
      )}
    </CContainer>
  );
};

export default Assessments;