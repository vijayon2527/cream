import React from "react";
import "@fortawesome/fontawesome-free/css/all.min.css"; // Import Font Awesome

const teachers = [
  { id: 1, image: "img/team-1.jpg", name: "Vijay Kumar", role: "Web Designer" },
  { id: 2, image: "img/team-2.jpg", name: "Sai Rekha", role: "Graphic Designer" },
  { id: 3, image: "img/team-3.jpg", name: "Veena", role: "Software Engineer" },
  { id: 4, image: "img/team-4.jpg", name: "Ramya", role: "Data Scientist" },
  { id: 5, image: "img/team-1.jpg", name: "Vijay Kumar", role: "UX Designer" },
  { id: 6, image: "img/team-2.jpg", name: "Sai Rekha", role: "Project Manager" },
  { id: 7, image: "img/team-3.jpg", name: "Veena", role: "Backend Developer" },
  { id: 8, image: "img/team-4.jpg", name: "Ramya", role: "AI Engineer" }
];

const STATIC_URL = process.env.REACT_APP_STATIC_URL || "";

const Team = () => {
  return (
    <div className="container-fluid py-5">
      <div className="container pt-5 pb-3">
        <div className="text-center mb-5">
          <h5 className="text-primary text-uppercase mb-3" style={{ letterSpacing: "5px" }}>
            Teachers
          </h5>
          <h1>Meet Our Teachers</h1>
        </div>
        <div className="row">
          {teachers.map((teacher) => (
            <div className="col-md-6 col-lg-3 text-center team mb-4" key={teacher.id}>
              <div className="team-item rounded overflow-hidden mb-2">
                <div className="team-img position-relative">
                  <img className="img-fluid" src={`${STATIC_URL}/${teacher.image}`} alt={teacher.name} />
                  <div className="team-social">
                    <a className="btn btn-outline-light btn-square mx-1" href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                      <i className="fab fa-twitter"></i>
                    </a>
                    <a className="btn btn-outline-light btn-square mx-1" href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                      <i className="fab fa-facebook-f"></i>
                    </a>
                    <a className="btn btn-outline-light btn-square mx-1" href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                      <i className="fab fa-linkedin-in"></i>
                    </a>
                    <a className="btn btn-outline-light btn-square mx-1" href="https://instagram.com" target="-blank" rel="noopener noreferrer">
                     <i className="fab fa-instagram"></i>
                    </a> 
                  </div>
                </div>
                <div className="bg-secondary p-4">
                  <h5>{teacher.name}</h5>
                  <p className="m-0">{teacher.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Team;