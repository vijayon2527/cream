import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import {
  CCard, CCardBody, CCardHeader, CButton, CAlert, CFormCheck, CSpinner,
  CContainer, CRow, CCol,CBadge
} from '@coreui/react';

const QuestionPaper = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(null);
  const [timerInterval, setTimerInterval] = useState(null);
  const [notification, setNotification] = useState('');
  const [submittedIds, setSubmittedIds] = useState([]);
  const [expiredTime, setExpiredTime] = useState(null);

  const [studentInfo, setStudentInfo] = useState(null);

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
    const deadline = new Date(`${assessment.assigned_date}T${assessment.assigned_time}`);
    deadline.setMinutes(deadline.getMinutes() + assessment.duration);
    const remaining = Math.floor((deadline - now) / 1000); 

    if (remaining <= 0) {
      setNotification('⛔ Time limit for this assessment has expired.');
      return;
    }

    setSelectedAssessment(assessment);
    setAnswers({});
    setTimeLeft(remaining);
    setExpiredTime(deadline);

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setExpiredTime(new Date());
          handleSubmitAttempt(true);  
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    setTimerInterval(interval);
  };

  const formatTime = (seconds) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleOptionChange = (questionId, optionId) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmitAttempt = (auto = false) => {
    if (!selectedAssessment) return;
    if (timerInterval) clearInterval(timerInterval);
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
        setNotification(auto ? "⌛ Time's up! Auto-submitted." : "✅ Submitted successfully.");
        setSubmittedIds(prev => [...prev, selectedAssessment.id]);
        setSelectedAssessment(null);
        setAnswers({});
        setTimeLeft(null);
        setExpiredTime(null);
      })
      .catch(() => setNotification('❌ Submission failed.'))
      .finally(() => setSubmitting(false));
  };

  if (loading) return <CSpinner color="primary" />;

  return (
    <CContainer className="py-4">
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
              const deadline = new Date(`${a.assigned_date}T${a.assigned_time}`);
              deadline.setMinutes(deadline.getMinutes() + a.duration);
              const expired = now > deadline;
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
            <CCard>
             <CCardHeader className="position-relative text-center">
             <div className="position-absolute top-0 end-0 p-2 d-flex flex-column align-items-end gap-2">
              {studentInfo && (
                <div className="text-end bg-light p-2 rounded shadow-sm" style={{ minWidth: '220px' }}>
                  <div className="fw-bold mb-1">🧑‍🎓 Student Info</div>
                  <div><strong>Name:</strong> {studentInfo.first_name} {studentInfo.last_name}</div>
                  <div><strong>Reg. No:</strong> {studentInfo.regnumber}</div>
                </div>
              )}
              <CBadge color="dark" className="fs-6">
                ⏳ Time Left: {formatTime(timeLeft || 0)}
                </CBadge>
              </div>
              <div>
                <h4 className="mb-0">{selectedAssessment.title}</h4>
                <p className="text-muted mb-1"><strong>College:</strong>{selectedAssessment.assigned_to}</p>
                <p className="text-muted mb-0"><strong>Course:</strong>{selectedAssessment.courses}</p>
                <p className="text-muted mb-1"><strong>Subject:</strong>{selectedAssessment.subject}</p>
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
                <div className="d-flex gap-2 mt-4 justify-content-end">
                  <CButton color="success" onClick={() => handleSubmitAttempt(false)} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Exam'}
                  </CButton>
                  <CButton
                    color="secondary"
                    onClick={() => {
                      if (timerInterval) clearInterval(timerInterval);
                      setSelectedAssessment(null);
                      setTimeLeft(null);
                      setExpiredTime(null);
                    }}
                  >
                    Cancel
                  </CButton>
                </div>
              </CCardBody>
            </CCard>
          )}
        </CCol>
      </CRow>
    </CContainer>
  );
};

export default QuestionPaper;
