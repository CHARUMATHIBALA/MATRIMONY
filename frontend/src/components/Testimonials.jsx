import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Testimonials(){
  const [testimonials, setTestimonials] = useState([]);
  
  useEffect(() => { 
    axios.get('http://localhost:4000/api/testimonials')
      .then(r => setTestimonials(r.data))
      .catch(() => {}); 
  }, []);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };
  
  return (
    <section className="py-4">
      <div className="text-center mb-5">
        <h2 className="display-5 fw-bold text-dark mb-3">Success Stories</h2>
        <p className="lead text-muted">Real couples, real love stories</p>
      </div>
      
      <div className="row g-4">
        {testimonials.map(testimonial => (
          <div key={testimonial._id} className="col-lg-4 col-md-6">
            <div className="testimonial-card">
              <div className="testimonial-text">
                "{testimonial.story}"
              </div>
              <div className="testimonial-author">
                {testimonial.photo ? (
                  <img 
                    src={testimonial.photo} 
                    alt={testimonial.name}
                    className="testimonial-avatar"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : (
                  <div className="testimonial-avatar d-flex align-items-center justify-content-center bg-primary text-white fw-bold">
                    {getInitials(testimonial.name)}
                  </div>
                )}
                <div className="testimonial-info">
                  <h6 className="mb-0">{testimonial.name}</h6>
                  <small className="text-muted">Happy Couple</small>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
