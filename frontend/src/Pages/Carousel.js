import React from "react";
const STATIC_URL = process.env.REACT_APP_STATIC_URL;

const Carousel = () => {
    return (
      <div className="container-fluid p-0 pb-5 mb-5">
        <div id="header-carousel" className="carousel slide carousel-fade" data-bs-ride="carousel">
          <ol className="carousel-indicators">
            <li data-bs-target="#header-carousel" data-bs-slide-to="0" className="active"></li>
            <li data-bs-target="#header-carousel" data-bs-slide-to="1"></li>
            <li data-bs-target="#header-carousel" data-bs-slide-to="2"></li>
          </ol>
          <div className="carousel-inner">
            {["carousel-1.jpg", "carousel-2.jpg", "carousel-3.jpg"].map((image, index) => (
              <div key={index} className={`carousel-item ${index === 0 ? "active" : ""}`} style={{ minHeight: "300px" }}>
                <img className="position-relative w-100" src={`${STATIC_URL}/img/${image}`} alt={`Slide ${index + 1}`} style={{ minHeight: "300px", objectFit: "cover" }} />
                <div className="carousel-caption d-flex align-items-center justify-content-center">
                  <div className="p-5" style={{ width: "100%", maxWidth: "900px" }}>
                    <h5 className="text-white text-uppercase mb-md-3">Best Online Courses</h5>
                    <h1 className="display-3 text-white mb-md-4">
                      {index === 0 ? "Best Education From Your Home" : index === 1 ? "Best Online Learning Platform" : "New Way To Learn From Home"}
                    </h1>
                    <a href="/" className="btn btn-primary py-md-2 px-md-4 font-weight-semi-bold mt-2">
                      Learn More
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

export default Carousel;
