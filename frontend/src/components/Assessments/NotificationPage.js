import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';

function TpoNotificationsPanel() {
  const [notifications, setNotifications] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [collegeMap, setCollegeMap] = useState({});

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axiosInstance.get("/api/assessments/notifications/tpo/", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`
        }
      });
      const data = response.data;

      const grouped = {};
      data.forEach((n) => {
        const collegeName = n.college || "Unknown College";
        if (!grouped[collegeName]) {
          grouped[collegeName] = [];
        }
        grouped[collegeName].push(n);
      });

      setNotifications(data);
      setCollegeMap(grouped);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const markCollegeMessagesAsRead = async (collegeName) => {
    const unreadMessages = collegeMap[collegeName]?.filter(msg => !msg.is_read);
    for (const msg of unreadMessages) {
      await axiosInstance.patch(`/api/assessments/notifications/${msg.id}/mark-read/`);
    }
    fetchNotifications();
  };

  return (
    <div className="container">
      {/* Headline */}
      <h3 className="mb-4 fw-bold text-primary">Notifications</h3>

      <div className="d-flex border rounded shadow-lg" style={{ height: '85vh', background: 'linear-gradient(to right, #f0f2f5, #dfe9f3)' }}>
        {/* Left Panel */}
        <div style={{
          width: '30%',
          background: 'linear-gradient(135deg, #ffffff, #e3f2fd)',
          borderRight: '1px solid #ccc',
          overflowY: 'auto',
          boxShadow: 'inset -1px 0 5px rgba(0,0,0,0.05)'
        }}>
          <div className="p-3 bg-primary text-white fw-bold fs-5 border-bottom shadow-sm">
            Colleges
          </div>
          {Object.keys(collegeMap).map((collegeName, index) => {
            const unreadCount = collegeMap[collegeName]?.filter(m => !m.is_read).length;
            const isSelected = selectedCollege === collegeName;

            return (
              <div
                key={index}
                onClick={async () => {
                  if (isSelected) {
                    setSelectedCollege(null); // Close if already selected
                  } else {
                    setSelectedCollege(collegeName);
                    await markCollegeMessagesAsRead(collegeName);
                  }
                }}
                className={`d-flex align-items-center justify-content-between p-3 border-bottom ${isSelected ? 'bg-info text-white' : 'bg-transparent'}`}
                style={{
                  cursor: 'pointer',
                  transition: 'background-color 0.3s ease'
                }}
              >
                <div className="d-flex align-items-center">
                  <img
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(collegeName)}&background=random&bold=true`}
                    alt="College Logo"
                    className="rounded-circle me-3"
                    width={45}
                    height={45}
                  />
                  <div className="fw-semibold">{collegeName}</div>
                </div>
                {unreadCount > 0 && (
                  <span className="badge bg-danger shadow-sm">{unreadCount}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Panel */}
        <div className="flex-grow-1 d-flex flex-column" style={{ background: 'linear-gradient(to bottom, #ffffff, #f9f9f9)' }}>
          <div className="p-3 border-bottom bg-white d-flex align-items-center shadow-sm">
            <h5 className="mb-0">{selectedCollege || 'Select a college to view messages'}</h5>
          </div>
          <div className="p-4 overflow-auto flex-grow-1">
            {selectedCollege && collegeMap[selectedCollege] ? (
              collegeMap[selectedCollege].map((msg) => (
                <div
                  key={msg.id}
                  className="mb-3 p-3 rounded shadow"
                  style={{
                    backgroundColor: msg.is_read ? '#fefefe' : '#d1ecf1',
                    borderLeft: msg.is_read ? '4px solid #ccc' : '4px solid #0c5460',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div className="text-dark">{msg.message}</div>
                </div>
              ))
            ) : (
              <p className="text-muted"></p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TpoNotificationsPanel;
