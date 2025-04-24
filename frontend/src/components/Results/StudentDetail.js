// StudentDetailModal.jsx
import React from 'react';

const StudentDetailModal = ({ student, onClose }) => {
  if (!student) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg w-full relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-600 hover:text-red-600"
        >
          ✕
        </button>

        <h2 className="text-xl font-semibold mb-4">Student Details</h2>
        <div className="space-y-2">
          <p><strong>Name:</strong> {student.student_name}</p>
          <p><strong>Email:</strong> {student.student_email}</p>
          <p><strong>Reg. No:</strong> {student.regnumber}</p>
          <p><strong>College:</strong> {student.college}</p>
          <p><strong>Course:</strong> {student.course}</p>
          <p><strong>Score:</strong> {student.score}</p>
          <p><strong>Percentage:</strong> {student.percentage}%</p>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailModal;
