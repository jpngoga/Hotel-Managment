import { useState } from "react";
import { Mail, Send, MessageSquare, CheckCircle, AlertCircle } from "lucide-react";

import { apiRequest } from "../../services/api";
import PublicNavbar from "../../components/public/PublicNavbar";
import PublicFooter from "../../components/public/PublicFooter";

import "./Contact.css";

function Contact() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState({
    type: "",
    text: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFeedback({ type: "", text: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    setFeedback({ type: "", text: "" });

    try {
      const response = await apiRequest("/contact/messages/", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      setFeedback({
        type: "success",
        text: response.message || "Your message has been received.",
      });

      setFormData({
        full_name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text: error.message || "Unable to send your message. Please try again.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="contact-page">
      <PublicNavbar />

      <section className="contact-hero">
        <span>WE ARE HERE TO HELP</span>
        <h1>Contact GrandStay</h1>
        <p>
          Have a question, request, or feedback? Send us a message
          and our team will be able to review it.
        </p>
      </section>

      <section className="contact-content">
        <div className="contact-information">
          <span className="contact-section-label">GET IN TOUCH</span>
          <h2>We Would Love to Hear From You</h2>
          <p>
            Whether you need help with a room booking or have a
            question about your stay, use the form to contact us.
          </p>

          <div className="contact-info-item">
            <div className="contact-info-icon">
              <Mail size={22} />
            </div>
            <div>
              <h3>Send Us a Message</h3>
              <p>Complete the form and submit your enquiry.</p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-info-icon">
              <MessageSquare size={22} />
            </div>
            <div>
              <h3>Guest Support</h3>
              <p>
                Messages are recorded for the hotel team to review.
              </p>
            </div>
          </div>
        </div>

        <div className="contact-form-card">
          <h2>Leave a Message</h2>
          <p className="contact-form-subtitle">
            Fill in the details below.
          </p>

          {feedback.text && (
            <div className={`contact-feedback ${feedback.type}`}>
              {feedback.type === "success" ? (
                <CheckCircle size={19} />
              ) : (
                <AlertCircle size={19} />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="contact-form-row">
              <div className="contact-form-group">
                <label htmlFor="contact-full-name">Full Name</label>
                <input
                  id="contact-full-name"
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  maxLength={150}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  maxLength={254}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="contact-form-group">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="What is your enquiry about?"
                maxLength={200}
                required
              />
            </div>

            <div className="contact-form-group">
              <label htmlFor="contact-message">Your Message</label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows={6}
                minLength={10}
                required
              />
            </div>

            <button
              type="submit"
              className="contact-submit-button"
              disabled={sending}
            >
              {sending ? "Sending..." : "Send Message"}
              <Send size={17} />
            </button>
          </form>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export default Contact;
