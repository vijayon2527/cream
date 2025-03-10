import React, { useEffect, useState } from "react";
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
import CourseUpdate from "./CourseUpdate";
import CourseDeleteConfirm from "./CourseDeleteConfirm";
import CreateCourse from "./CreateCourse";
import Modal from "../../common/AGPModal";
import axiosInstance from "../../../utils/axiosInstance";

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/api/courses/courses/");
        setCourses(response.data);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    if (courses.length > 0) {
      const table = $("#courseTable").DataTable();
      return () => {
        table.destroy();
      };
    }
  }, [courses]);

  const handleCourseCreated = (newCourse) => {
    setCourses((prev) => [newCourse, ...prev]);
  };

  const handleCourseUpdated = (updatedCourse) => {
    setCourses((prev) =>
      prev.map((course) => (course.id === updatedCourse.id ? updatedCourse : course))
    );
  };

  const handleCourseDeleted = (courseId) => {
    setCourses((prev) => prev.filter((course) => course.id !== courseId));
  };

  const openModal = (action, course = null) => {
    setModalAction(action);
    setSelectedCourse(course);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedCourse(null);
  };

  return (
    <CContainer fluid className="p-3 bg-light">
      <CTooltip content="Add a Course" placement="top">
        <CButton color="primary" onClick={() => openModal("create")} className="mb-3 float-end">
          <CIcon icon={cilUserPlus} />
        </CButton>
      </CTooltip>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <table id="courseTable" className="display">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Highlights</th>
              <th>Code</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course, index) => (
              <tr key={course.id}>
                <td>{index + 1}</td>
                <td>{course.name}</td>
                <td>{course.highlights}</td>
                <td>{course.code}</td>
                <td>{course.date ? new Date(course.date).toLocaleDateString() : "-"}</td>
                <td>
                  <CIcon
                    icon={cilPen}
                    onClick={() => openModal("update", course)}
                    className="text-primary cursor-pointer me-2"
                    title="Update"
                  />
                  <CIcon
                    icon={cilTrash}
                    onClick={() => openModal("delete", course)}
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
          create: "Create Course",
          update: "Update Course",
          delete: "Delete Course",
        }[modalAction]}
        size={modalAction === "create" || modalAction === "update" ? "lg" : ""}
      >
        {modalAction === "create" && (
          <CreateCourse onCourseCreated={handleCourseCreated} onClose={closeModal} courses={courses} />
        )}
        {modalAction === "update" && (
          <CourseUpdate
            courseId={selectedCourse?.id}
            onClose={closeModal}
            onCourseUpdated={handleCourseUpdated}
            courses={courses}
          />
        )}
        {modalAction === "delete" && (
          <CourseDeleteConfirm
            course={selectedCourse}
            onClose={closeModal}
            removeCourse={handleCourseDeleted}
          />
        )}
      </Modal>
    </CContainer>
  );
};

export default CourseList;
