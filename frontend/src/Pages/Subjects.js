import React from "react";


const subjects = [
    { id: 1, name: "Web Design", image: "img/cat-1.jpg" },
    { id: 2, name: "Development", image: "img/cat-2.jpg" },
    { id: 3, name: "Game Design", image: "img/cat-3.jpg" },
    { id: 4, name: "Apps Design", image: "img/cat-4.jpg" },
    { id: 5, name: "Marketing", image: "img/cat-5.jpg" },
    { id: 6, name: "Research", image: "img/cat-6.jpg" },
    { id: 7, name: "Content Writing", image: "img/cat-7.jpg" },
    { id: 8, name: "SEO", image: "img/cat-8.jpg" },
  ];
  const STATIC_URL = process.env.REACT_APP_STATIC_URL;

  const Subjects = () => {
    return (
      <div className="container-fluid py-5">
        <div className="container pt-5 pb-3">
          <div className="text-center mb-5">
            <h5 className="text-primary text-uppercase mb-3" style={{ letterSpacing: "5px" }}>Subjects</h5>
            <h1>Explore Top Subjects</h1>
          </div>
          <div className="row">
            {subjects.map((subject) => (
              <div className="col-lg-3 col-md-6 mb-4" key={subject.id}>
                <div className="cat-item position-relative overflow-hidden rounded mb-2">
                  <img className="img-fluid" src={`${STATIC_URL}/${subject.image}`} alt={subject.name} />
                  <a className="cat-overlay text-white text-decoration-none" href="">
                    <h4 className="text-white font-weight-medium">{subject.name}</h4>
                    <span>100 Courses</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

export default Subjects;
