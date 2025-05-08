import React, { useEffect, useState, useRef } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import {
  CCard, CCardBody, CCardHeader, CButton, CAlert, CFormCheck, CSpinner,
  CContainer, CRow, CCol, CModal, CModalHeader, CModalBody, CModalFooter
} from '@coreui/react';

const QuestionPaper = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(null);
  const [notification, setNotification] = useState('');
  const [submittedIds, setSubmittedIds] = useState([]);
  const [studentInfo, setStudentInfo] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [showInstructions, setShowInstructions] = useState(false); // for instruction modal
  const timerRef = useRef(null);

  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmitAttempt(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft]);

  useEffect(() => {
    axiosInstance.get('/api/students/student-info/')
      .then(res => setStudentInfo(res.data))
      .catch(err => console.error('Failed to load student info:', err));
  }, []);

  useEffect(() => {
    axiosInstance.get('/api/students/student/assessments/')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : [];
        const submitted = data.filter(a => a.submitted).map(a => a.id);
        setSubmittedIds(submitted);
        setAssessments(data);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load assessments');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectAssessment = (assessment) => {
    const now = new Date();
    const assignedDateTime = new Date(`${assessment.assigned_date}T${assessment.assigned_time}`);
    const durationParts = assessment.duration.split(':');
    const durationSeconds = (+durationParts[0]) * 3600 + (+durationParts[1]) * 60 + (+durationParts[2]);
    const deadline = new Date(assignedDateTime.getTime() + durationSeconds * 1000);

    if (now < assignedDateTime) {
      setModalMessage('⛔ Your exam has not started yet.');
      setShowModal(true);
      return;
    }

    if (now > deadline) {
      setModalMessage('⛔ The time for this test has expired.');
      setShowModal(true);
      return;
    }
    
    if (now > deadline) {
      setModalMessage('⛔ The time for this test has expired.');
      setShowModal(true);
      return;
    }
    

    const remaining = Math.floor((deadline - now) / 1000);
    setSelectedAssessment(assessment);
    setAnswers({});
    setShowInstructions(true); // show instruction modal
  };

  const startExam = () => {
    const now = new Date();
    const assignedDateTime = new Date(`${selectedAssessment.assigned_date}T${selectedAssessment.assigned_time}`);
    const durationParts = selectedAssessment.duration.split(':');
    const durationSeconds = (+durationParts[0]) * 3600 + (+durationParts[1]) * 60 + (+durationParts[2]);
    const deadline = new Date(assignedDateTime.getTime() + durationSeconds * 1000);
    const remaining = Math.floor((deadline - now) / 1000);

    setShowInstructions(false); // hide instruction modal
    setTimeLeft(remaining); // start timer
  };

  const handleOptionChange = (questionId, optionId) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmitAttempt = (auto = false) => {
    if (!selectedAssessment || submitting) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setSubmitting(true);

    const payload = {
      assessment: selectedAssessment.id,
      answers: Object.entries(answers).map(([questionId, selected_option]) => ({
        question: parseInt(questionId),
        selected_option
      }))
    };

    axiosInstance.post('/api/students/assessment-attempts/', payload)
      .then(() => {
        const message = auto ? "✅ Time's up! Exam submitted successfully." : "✅ Exam submitted successfully.";
        setModalMessage(message);
        setShowModal(true);
        setNotification('');
        setSubmittedIds(prev => [...prev, selectedAssessment.id]);
        setSelectedAssessment(null);
        setAnswers({});
        setTimeLeft(null);
      })
      .catch(() => {
        setNotification('❌ Submission failed. Please try again.');
      })
      .finally(() => setSubmitting(false));
  };

  const handleCancel = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSelectedAssessment(null);
    setShowInstructions(false);
    setTimeLeft(null);
  };

  const formatTime = (seconds) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const getTimeColor = (timeLeft) => {
    if (timeLeft <= 300) {
      return 'text-danger';
    }
    return 'text-success';
  };

  if (loading) return <CSpinner color="primary" />;

  return (
    <CContainer className="py-4">
      {selectedAssessment && timeLeft && (
       <div className="d-flex justify-content-end">
       <CButton
         color="light"
         className="fw-bold shadow-sm mb-3"
         style={{ 
           fontSize: '1.1rem',
           position: 'fixed',   // <- change to fixed
           top: '70px',         // <- stays 70px from top
           right: '20px',       // <- add some right margin
           zIndex: '1030',
           pointerEvents: 'none'
         }}
       >
         ⏳ <span style={{ color: 'black' }}>Time Left:</span>
         <span className={getTimeColor(timeLeft)} style={{ marginLeft: '5px' }}>
           {formatTime(timeLeft || 0)}
         </span>
       </CButton>
     </div>
     
      )}

      <CRow>
        <CCol>
        {notification && (
          <CAlert color="info" dismissible onClose={() => setNotification('')}>
            {notification}
          </CAlert>
        )}


          {!selectedAssessment ? (
            assessments.map((a) => {
              const now = new Date();
              const assignedDateTime = new Date(`${a.assigned_date}T${a.assigned_time}`);
              const durationParts = a.duration.split(':');
              const durationSeconds = (+durationParts[0]) * 3600 + (+durationParts[1]) * 60 + (+durationParts[2]);
              const deadline = new Date(assignedDateTime.getTime() + durationSeconds * 1000);
              const expired = now > deadline;
              const notStarted = now < assignedDateTime;
              const submitted = submittedIds.includes(a.id);
                
              return (
                <CCard key={a.id} className="mb-3">
                  <CCardHeader className="d-flex justify-content-between">
                    <div>
                      <h5>{a.title}</h5>
                      <p><strong>College:</strong> {a.assigned_to || 'N/A'}</p>
                      <p><strong>Course:</strong> {a.courses || 'N/A'}</p>
                      <p><strong>Subject:</strong> {a.subject || 'N/A'}</p>
                      <p><strong>Date & Time:</strong> {a.assigned_date} at {a.assigned_time}</p>
                    </div>
                    <div>
                      {submitted ? (
                        <span className="text-success">✅ Submitted</span>
                      ) : expired ? (
                        <span className="text-danger">⛔ Expired</span>
                      ) : (
                        <CButton color="primary" onClick={() => handleSelectAssessment(a)}>
                          Attend Test
                        </CButton>
                      )}
                    </div>
                  </CCardHeader>
                </CCard>
              );
            })
          ) : (
            selectedAssessment && (
              <CCard>
                <CCardHeader className="position-relative">
                  <div className="d-flex justify-content-start">
                    <div>
                      <h4 className="mb-0">{selectedAssessment.title}</h4>
                      <p className="text-muted mb-1"><strong>College:</strong> {selectedAssessment.assigned_to}</p>
                      <p className="text-muted mb-0"><strong>Course:</strong> {selectedAssessment.courses}</p>
                      <p className="text-muted mb-1"><strong>Subject:</strong> {selectedAssessment.subject}</p>
                    </div>
                  </div>

                  <div className="position-absolute top-0 end-0 p-2 d-flex flex-column align-items-end gap-2">
                    {studentInfo && (
                        <div className="text-end bg-light p-2 rounded shadow-sm" style={{ minWidth: '220px' }}>
                      <div className="fw-bold mb-1">🧑‍🎓 Student Info</div>
                      <div><strong>Name:</strong> {studentInfo.first_name} {studentInfo.last_name}</div>
                       <div><strong>Reg. No:</strong> {studentInfo.regnumber}</div>
                     </div>
                    )}
                  </div>
                </CCardHeader>

                <CCardBody>
                {selectedAssessment.questions.map((q, idx) => (
                  <div key={q.id} className="mb-4">
                    <p><strong>Q{idx + 1}. {q.content}</strong></p>
                    {q.options.map((opt) => (
                      <CFormCheck
                        key={opt.id}
                        type="radio"
                        name={`q-${q.id}`}
                        label={opt.text}
                        checked={answers[q.id] === opt.id}
                        onChange={() => handleOptionChange(q.id, opt.id)}
                      />
                    ))}
                    </div>
                  ))}

                  <div className="d-flex justify-content-end gap-2 mt-4">
                    <CButton color="secondary" onClick={handleCancel}>Cancel</CButton>
                    <CButton color="primary" onClick={() => handleSubmitAttempt(false)} disabled={submitting}>
                      {submitting ? 'Submitting...' : 'Submit Test'}
                    </CButton>
                  </div>
                </CCardBody>
              </CCard>
            )
          )}
        </CCol>
      </CRow>

      {/* General purpose message modal */}
      <CModal visible={showModal} onClose={() => setShowModal(false)}>
        <CModalHeader onClose={() => setShowModal(false)}>
          <strong>Notification</strong>
        </CModalHeader>
        <CModalBody>{modalMessage}</CModalBody>
        <CModalFooter>
          <CButton color="primary" onClick={() => setShowModal(false)}>Close</CButton>
        </CModalFooter>
      </CModal>

      {/* Instructions Modal */}
      <CModal visible={showInstructions} onClose={() => setShowInstructions(false)}>
        <CModalHeader onClose={() => setShowInstructions(false)}>
          <strong>📚 Exam Instructions</strong>
        </CModalHeader>
        <CModalBody>
          <ul>
            <li>🔹 Read each question carefully.</li>
            <li>🔹 Select the correct option for each question.</li>
            <li>🔹 You cannot go back once the exam is submitted.</li>
            <li>🔹 Time is limited. Make sure to submit before time ends.</li>
            <li>🔹 Once you click "Start Exam", the timer will start.</li>
          </ul>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={handleCancel}>Cancel</CButton>
          <CButton color="primary" onClick={startExam}>Start Exam</CButton>
        </CModalFooter>
      </CModal>

    </CContainer>
  );
};

export default QuestionPaper;

