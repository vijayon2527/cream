import React from "react";
const STATIC_URL = process.env.REACT_APP_STATIC_URL;

const About = () => {
  
    return (
      <div className="container-fluid py-5">
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-5">
              <img className="img-fluid rounded mb-4 mb-lg-0" src={`${STATIC_URL}/img/about.jpg`} alt="About Us" />
            </div>
            <div className="col-lg-7">
              <div className="text-left mb-4">
                <h5 className="text-primary text-uppercase mb-3" style={{ letterSpacing: "5px" }}>About Us</h5>
                <h1>Innovative Way To Learn</h1>
              </div>
              <p>
                Aliquyam accusam clita nonumy ipsum sit sea clita ipsum clita, ipsum dolores amet voluptua duo dolores et
                sit ipsum rebum, sadipscing et erat eirmod diam kasd labore clita est.
              </p>
              <a href="" className="btn btn-primary py-md-2 px-md-4 font-weight-semi-bold mt-2">
                Learn More
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  };

export default About;
