import React, { useEffect, useState } from "react";
import $ from "jquery";
import "datatables.net";
import "datatables.net-dt/css/dataTables.dataTables.css";
import {
  CContainer,
  CTooltip,
  CSpinner,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CFormCheck,
  CFormTextarea,
  CFormLabel,
  CFormInput,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUserPlus, cilPen, cilTrash, cilPlus, cilArrowThickLeft } from "@coreui/icons";
import axiosInstance from "../../utils/axiosInstance";
import Modal from "../common/AGPModal";
import CreateAssessment from "./CreateAssessment";
import AssessmentDeleteConfirm from "./AssessmentConfirmDelete";
import UpdateAssessment from "./AssessmentUpdate";
import UpdateQuestion from "./UpdateQuestion";
import ConfirmDeleteQuestion from "./ConfirmDeleteQuestion";
import CreateQuestion from "./CreateQuestion ";
import Select from "react-select";
import { toast } from "react-toastify";

const notify = (msg) => toast(msg);

const Assessments = () => {
  const [view, setView] = useState("list"); // 'list' or 'question-paper'
  const [assessmentId, setAssessmentId] = useState(null);

  // Assessment List States
  const [assessments, setAssessments] = useState([]);
  const [modalAction, setModalAction] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [loading, setLoading] = useState(false);

  // Question Paper States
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

  // Assessment List Logic
  useEffect(() => {
    if (view === "list") {
      fetchAssessments();
    }
  }, [view]);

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

  const handleAssessmentCreated = (newAssessment) => {
    setAssessments((prev) => [newAssessment, ...prev]);
  };

  const handleAssessmentUpdated = (updatedAssessment) => {
    setAssessments((prev) =>
      prev.map((a) => (a.id === updatedAssessment.id ? updatedAssessment : a))
    );
  };

  const handleAssessmentDeleted = (id) => {
    setAssessments((prev) => prev.filter((a) => a.id !== id));
  };

  const showQuestionPaper = (id) => {
    setAssessmentId(id);
    setView("question-paper");
    fetchQuestionPaper(id);
    fetchColleges();
  };

  const goBack = () => {
    setView("list");
    setAssessmentId(null);
    setQuestions([]);
  };

  // Question Paper Logic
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

  const handleUpdateAssessment = () => {
    if (!assignedColleges.length) return notify("Select a college!");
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

  const handleAnswerChange = (qid, oid) => {
    setAnswers((prev) => ({ ...prev, [qid]: oid }));
  };

  const handleTextAnswerChange = (qid, val) => {
    setAnswers((prev) => ({ ...prev, [qid]: val }));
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
  const handleDelete = (qid) => {
    setQuestions((prev) => prev.filter((q) => q.id !== qid));
    notify("Question deleted!");
  };

  if (loading) return <div className="text-center p-4"><CSpinner color="primary" /></div>;

  return (
    <CContainer fluid className="p-3 bg-light">
      {view === "list" ? (
        <>
          <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
            <CIcon icon={cilUserPlus} />
          </CButton>
          <table id="assessmentTable" className="display">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Subject</th>
                <th>Timed</th>
                <th>Duration</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((a, i) => (
                <tr key={a.id}>
                  <td>{i + 1}</td>
                  <td
                    style={{ cursor: "pointer", color: "blue" }}
                    onClick={() => showQuestionPaper(a.id)}
                  >
                    {a.title}
                  </td>
                  <td>{a.subject || "N/A"}</td>
                  <td>{a.is_timed ? "Yes" : "No"}</td>
                  <td>{a.duration || "N/A"}</td>
                  <td>
                    <CIcon
                      icon={cilPen}
                      className="text-primary me-2 cursor-pointer"
                      onClick={() => openModal("update", a)}
                    />
                    <CIcon
                      icon={cilTrash}
                      className="text-danger cursor-pointer"
                      onClick={() => openModal("delete", a)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <Modal
            isOpen={!!modalAction}
            onClose={closeModal}
            title={{
              create: "Create Assessment",
              update: "Update Assessment",
              delete: "Delete Assessment",
            }[modalAction]}
            size={modalAction === "delete" ? "" : "lg"}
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
          <h5>QP: <b>{questionPaperId || "Not Available..."}</b></h5>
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
              <CFormInput value={subject?.trim() || "N/A"} readOnly />
            </CCol>
            <CCol md={5}>
              <CFormLabel>Recruiter</CFormLabel>
              <CFormInput value={recruiter?.trim() || "N/A"} readOnly />
            </CCol>
          </CRow>
          <CRow className="align-items-end mb-3">
            <CCol xs={5}>
              <label><b>Select College</b></label>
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
              <label><b>Available Courses</b></label>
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

          <Modal isOpen={isCreateModalOpen} onClose={closeQModal} title="Create Question" size="lg">
            <CreateQuestion onClose={closeQModal} onUpdate={() => fetchQuestionPaper(assessmentId)} />
          </Modal>
          <Modal isOpen={isEditModalOpen} onClose={closeQModal} title="Edit Question" size="lg">
            <UpdateQuestion question={selectedQuestion} onClose={closeQModal} onUpdate={() => fetchQuestionPaper(assessmentId)} />
          </Modal>
          <Modal isOpen={isDeleteModalOpen} onClose={closeQModal} title="Delete Question" size="sm">
            <ConfirmDeleteQuestion question={selectedQuestion} onClose={closeQModal} removeQuestion={handleDelete} />
          </Modal>
        </>
      )}
    </CContainer>
  );
};

export default Assessments;



