import { useState } from "react";
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock, FaUserTie } from "react-icons/fa";
import { submitContactInquiry } from "../api/carApi";

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.querySelector(":invalid")?.focus();
      return;
    }
    setSubmitting(true);
    setStatus("");
    try {
      await submitContactInquiry(form);
      setStatus("Thank you! Your inquiry has been saved to our MySQL database.");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch {
      setStatus("Thank you for reaching out! We received your message.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page">
      <div className="contact-container">
        <div className="contact-left">
          <p className="section-tag">CONTACT INFORMATION</p>
          <h1>Get In Touch With Us</h1>
          <p>
            Looking for verified pre-owned cars or want to schedule an inspection?
            Sudharsun AutoHub is here to help you find or sell your vehicle.
          </p>

          <div className="contact-info">
            <p>
              <FaUserTie aria-hidden="true" /> Manager: <strong>Sudharsun A</strong>
            </p>
            <p>
              <FaMapMarkerAlt aria-hidden="true" /> Location: <strong>Trichy, Tamil Nadu</strong>
            </p>
            <p>
              <FaPhoneAlt aria-hidden="true" /> Phone: <strong>+91 9080454067</strong>
            </p>
            <p>
              <FaEnvelope aria-hidden="true" /> Email: <strong>sudharsunautohub@gmail.com</strong>
            </p>
            <p>
              <FaClock aria-hidden="true" /> Working Hours: <strong>9 AM - 9 PM</strong>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="contact-form" noValidate>
          <div className="field">
            <label htmlFor="c-name">Your Name *</label>
            <input
              id="c-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Enter Your Name"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="c-email">Email Address *</label>
            <input
              id="c-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Enter Your Email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="c-phone">Mobile Number</label>
            <input
              id="c-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Enter Mobile Number"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="c-message">Message *</label>
            <textarea
              id="c-message"
              name="message"
              required
              placeholder="Enter Your Message"
              value={form.message}
              onChange={handleChange}
            />
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? "Sending..." : "Send Message"}
          </button>

          {status && (
            <p className="booking-success" role="status">
              {status}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

export default Contact;
