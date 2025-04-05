


import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import {
  CContainer,
  CButton,
  CTooltip,
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CFormCheck,
  CFormTextarea,
  CFormLabel,
  CFormInput
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilPencil, cilTrash, cilPlus } from "@coreui/icons";
import Modal from "../common/AGPModal";
import UpdateQuestion from "./UpdateQuestion";
import ConfirmDeleteQuestion from "./ConfirmDeleteQuestion";
import { toast } from "react-toastify";
import Select from "react-select";
import CreateQuestion from "./CreateQuestion ";
const notify = (message) => toast(message);

const QuestionPaper = () => {
  const { assessmentId } = useParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [questionPaperId, setQuestionPaperId] = useState("");
  const [assignedColleges, setAssignedColleges] = useState([]);
  const [subject, setSubject] = useState("");
  const [colleges, setColleges] = useState([]);
  const [newSubject, setNewSubject] = useState("");
  const [recruiter, setRecruiter] = useState("");
  const [courses, setCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);

  useEffect(() => {
    if (!assessmentId) return;
    fetchQuestions();
    fetchAssessmentDetails();
    fetchColleges();
  }, [assessmentId]);

  const fetchQuestions = () => {
    axiosInstance
      .get(`/api/assessments/questions/${assessmentId}`)
      .then((response) => {
        setQuestions(response.data);
        // Initialize answers with the correct answers for each question
        const initialAnswers = {};
        response.data.forEach((question) => {
          const correctOption = question.options.find((option) => option.is_correct);
          if (correctOption) {
            initialAnswers[question.id] = correctOption.id;  // Set correct answer for MCQ questions
          }
        });
        setAnswers(initialAnswers);  // Set the initial answers state
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching questions:", error);
        setLoading(false);
      });
  };

  const fetchAssessmentDetails = () => {
    axiosInstance
      .get(`/api/assessments/assessments/${assessmentId}/`)
      .then((response) => {
        setQuestionPaperId(response.data.question_paper_id);
        setSubject(response.data.subject);
        setRecruiter(response.data.created_by.first_name);
      })
      .catch((error) => {
        console.error("Error fetching assessment details:", error);
      });
  };

  const fetchColleges = () => {
    axiosInstance
      .get("/api/instutions/colleges/")
      .then((response) => {
        setColleges(response.data);
      })
      .catch((error) => {
        console.error("Error fetching colleges:", error);
      });
  };

  const fetchCoursesByColleges = (collegeIds) => {
    if (collegeIds.length === 0) return;

    const collegeIdString = collegeIds.join(",");
    axiosInstance
      .get(`/api/assessments/assessments/courses-by-college/?college_id=${collegeIdString}`)
      .then((res) => {
        setCourses(res.data);
      })
      .catch((err) => {
        console.error("Error fetching courses:", err);
        setCourses([]);
      });
  };

  const handleCollegeChange = (selected) => {
    setAssignedColleges(selected);
    const collegeIds = selected.map((c) => c.value);

    if (collegeIds.length > 0) {
      fetchCoursesByColleges(collegeIds);
    } else {
      setCourses([]);
      setSelectedCourses([]);
    }
  };

  const handleAnswerChange = (questionId, optionId) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: optionId,
    }));
  };

  const handleTextAnswerChange = (questionId, answerText) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: answerText,
    }));
  };

  const openCreateModal = () => setIsCreateModalOpen(true);
  const openEditModal = (question) => {
    setSelectedQuestion(question);
    setIsEditModalOpen(true);
  };
  const openDeleteModal = (question) => {
    setSelectedQuestion(question);
    setIsDeleteModalOpen(true);
  };
  const closeModal = () => {
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setSelectedQuestion(null);
  };

  const handleDelete = (questionId) => {
    setQuestions((prevQuestions) => prevQuestions.filter((q) => q.id !== questionId));
    notify("Question deleted successfully!");
  };

  const handleUpdateAssessment = () => {
    if (assignedColleges.length === 0) {
      notify("Please select at least one college");
      return;
    }

    const data = {
      subject: newSubject || subject,
      assigned_to: assignedColleges.map((college) => college.value),
      courses: selectedCourses.map((course) => course.value),
    };

    axiosInstance
      .patch(`/api/assessments/assessments/${assessmentId}/`, data)
      .then(() => {
        notify("Assessment updated successfully!");
        fetchAssessmentDetails();
        setNewSubject("");
        setAssignedColleges([]);
        setSelectedCourses([]);
      })
      .catch((error) => {
        console.error("Error updating assessment:", error);
        notify("Failed to update assessment");
      });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <CContainer fluid className="p-3 bg-light">
      <h5>QP: <b>{questionPaperId || "Not Available..."}</b></h5>

      <CRow className="mb-3">
        <CCol className="text-end">
          <CTooltip content="Add a Question" placement="top">
            <CButton color="primary" onClick={openCreateModal}>
              <CIcon icon={cilPlus} /> Add Question
            </CButton>
          </CTooltip>
        </CCol>
      </CRow>
      <CRow>
      <CCol md={5}>
          {/* Subject Text Field (Read-Only) */}
          <CFormLabel>Subject</CFormLabel>
          <CFormInput value={subject?.trim() || "Not Available"} readOnly />
        </CCol>
        <CCol md={5}>
          {/* Recruiter Text Field (Read-Only) */}
          <CFormLabel>Recruiter</CFormLabel>
          <CFormInput value={recruiter?.trim() || "Not Available"} readOnly />
        </CCol>
        <CCol md={1}>
          {/* Submit Button */}
          <CButton color="success" onClick={handleUpdateAssessment}>
            Submit
          </CButton>
        </CCol>
        </CRow>
      <CRow className="mb-3">
        <CCol xs={6}>
          <label><b>Select Colleges</b></label>
          <Select
            isMulti={false} // Make sure multi-select is disabled
            options={colleges.map((college) => ({
              value: college.id,
              label: college.college,
            }))}
            value={assignedColleges}
            onChange={(selected) => {
              const selectedOption = selected ? [selected] : [];
              setAssignedColleges(selectedOption);
              const collegeIds = selectedOption.map((c) => c.value);

              if (collegeIds.length > 0) {
                fetchCoursesByColleges(collegeIds);
              } else {
                setCourses([]);
                setSelectedCourses([]);
              }
            }}
            placeholder="Select College"
          />
        </CCol>

        <CCol xs={6}>
          <label><b>Available Courses</b></label>
          <Select
            isMulti
            options={courses.map((course) => ({
              value: course.id,
              label: course.name,
            }))}
            value={selectedCourses}
            onChange={setSelectedCourses}
            placeholder="Select Courses"
          />
        </CCol>
      </CRow>
      <CCard>
        <CCardHeader className="bg-primary text-white">
          <h4 className="mb-0">Questions</h4>
        </CCardHeader>
        <CCardBody>
          {questions.length === 0 ? (
            <div>No questions available</div>
          ) : (
            questions.map((question, index) => (
              <CCard key={question.id} className="mb-4">
                <CCardBody>
                  <CRow>
                    <CCol xs={9}>
                      <h5 className="mb-3">
                        {index + 1}. {question.content}
                      </h5>
                      <p className="text-muted">Points: {question.points}</p>
                      {question.question_type === "mcq" ? (
                        <div>
                          {question.options.map((option) => (
                            <CFormCheck
                              key={option.id}
                              type="radio"
                              name={`question_${question.id}`}
                              label={option.text}
                              value={option.id}
                              checked={answers[question.id] === option.id}
                              onChange={() => handleAnswerChange(question.id, option.id)}
                            />
                          ))}
                        </div>
                      ) : (
                        <CFormTextarea
                          placeholder="Your answer here..."
                          value={answers[question.id] || ""}
                          onChange={(e) => handleTextAnswerChange(question.id, e.target.value)}
                        />
                      )}
                    </CCol>
                    <CCol xs={3} className="text-end">
                      <CTooltip content="Edit Question">
                        <CButton
                          color="info"
                          className="me-2"
                          onClick={() => openEditModal(question)}
                        >
                          <CIcon icon={cilPencil} />
                        </CButton>
                      </CTooltip>
                      <CTooltip content="Delete Question">
                        <CButton color="danger" onClick={() => openDeleteModal(question)}>
                          <CIcon icon={cilTrash} />
                        </CButton>
                      </CTooltip>
                    </CCol>
                  </CRow>
                </CCardBody>
              </CCard>
            ))
          )}
        </CCardBody>
      </CCard>

      <Modal isOpen={isCreateModalOpen} onClose={closeModal} title="Create Question" size="lg">
        <CreateQuestion onClose={closeModal} onUpdate={fetchQuestions} />
      </Modal>
      <Modal isOpen={isEditModalOpen} onClose={closeModal} title="Edit Question" size="lg">
        <UpdateQuestion
          question={selectedQuestion}
          isOpen={isEditModalOpen}
          onClose={closeModal}
          onUpdate={fetchQuestions}
        />
      </Modal>
      <Modal isOpen={isDeleteModalOpen} onClose={closeModal} title="Delete Question" size="sm">
        <ConfirmDeleteQuestion
          question={selectedQuestion}
          onClose={closeModal}
          removeQuestion={handleDelete}
        />
      </Modal>
    </CContainer>
  );
};

export default QuestionPaper;