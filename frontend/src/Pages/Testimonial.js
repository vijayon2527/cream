import React from "react";
const STATIC_URL = process.env.REACT_APP_STATIC_URL;

const testimonials = [
  { text: "This platform helped me a lot!", img: "img/testimonial-1.jpg", name: "Client 1", profession: "Student" },
  { text: "Excellent courses and teachers.", img: "img/testimonial-2.jpg", name: "Client 2", profession: "Developer" },
  { text: "Great learning experience!", img: "img/testimonial-3.jpg", name: "Client 3", profession: "Designer" },
];

const Testimonial = () => (
    <div className="container-fluid py-5">
      <div className="container text-center">
        <h5 className="text-primary text-uppercase mb-3" style={{ letterSpacing: "5px" }}>Testimonial</h5>
        <h1>What Say Our Students</h1>
        <div className="row justify-content-center">
          {testimonials.map(testimonial => (
            <div key={testimonial.id} className="col-lg-8 text-center mb-4">
              <i className="fa fa-3x fa-quote-left text-primary mb-4"></i>
              <h4 className="font-weight-normal mb-4">{testimonial.text}</h4>
              <img className="img-fluid mx-auto mb-3" src={`${STATIC_URL}/${testimonial.img}`} alt={testimonial.name} />
              <h5 className="m-0">{testimonial.name}</h5>
              <span>{testimonial.profession}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

export default Testimonial;
