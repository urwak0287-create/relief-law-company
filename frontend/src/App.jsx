import React, { useState } from "react";
import "./index.css";
import ceoImage from "./assets/ceo.jpg";
 const API_URL = "https://relief-law-backend.vercel.app";

function App() {
  const [registration, setRegistration] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    legalMatter: "",
  });

  const [consultation, setConsultation] = useState({
    fullName: "",
    phone: "",
    email: "",
    legalMatter: "",
    description: "",
  });

  const [registrationMessage, setRegistrationMessage] = useState("");
  const [consultationMessage, setConsultationMessage] = useState("");

  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [consultationLoading, setConsultationLoading] = useState(false);

  const handleRegistrationChange = (e) => {
    setRegistration((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleConsultationChange = (e) => {
    setConsultation((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // =========================
  // REGISTRATION
  // =========================

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();

    setRegistrationLoading(true);
    setRegistrationMessage("");

    try {
      const response = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registration),
      });

      const text = await response.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        data = {
          message: text || "Server returned an invalid response.",
        };
      }

      if (!response.ok) {
        throw new Error(
          data.message || `Registration failed (${response.status})`
        );
      }

      setRegistrationMessage(
        data.message ||
          "Registration submitted successfully. Payment status: Pending."
      );

      setRegistration({
        fullName: "",
        phone: "",
        email: "",
        password: "",
        legalMatter: "",
      });
    } catch (error) {
      console.error("REGISTRATION ERROR:", error);

      setRegistrationMessage(
        error.message ||
          "Registration submit nahi ho saki. Backend check karein."
      );
    } finally {
      setRegistrationLoading(false);
    }
  };

  // =========================
  // CONSULTATION
  // =========================

  const handleConsultationSubmit = async (e) => {
    e.preventDefault();

    setConsultationLoading(true);
    setConsultationMessage("");

    try {
      const response = await fetch(`${API_URL}/api/consultations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(consultation),
      });

      const text = await response.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        data = {
          message: text || "Server returned an invalid response.",
        };
      }

      if (!response.ok) {
        throw new Error(
          data.message || `Consultation failed (${response.status})`
        );
      }

      setConsultationMessage(
        data.message ||
          "Consultation request submitted successfully."
      );

      setConsultation({
        fullName: "",
        phone: "",
        email: "",
        legalMatter: "",
        description: "",
      });
    } catch (error) {
      console.error("CONSULTATION ERROR:", error);

      setConsultationMessage(
        error.message ||
          "Consultation submit nahi ho saki. Backend check karein."
      );
    } finally {
      setConsultationLoading(false);
    }
  };

  // =========================
  // SCROLL
  // =========================

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">
        <div className="logo">
          <span className="logo-symbol">⚖</span>

          <div>
            <strong>RELIEF</strong>
            <span>LAW COMPANY</span>
          </div>
        </div>

        <nav>
          <button onClick={() => scrollToSection("home")}>
            Home
          </button>

          <button onClick={() => scrollToSection("about")}>
            About
          </button>

          <button onClick={() => scrollToSection("leadership")}>
            Leadership
          </button>

          <button onClick={() => scrollToSection("practice")}>
            Practice Areas
          </button>

          <button onClick={() => scrollToSection("registration")}>
            Registration
          </button>

          <button onClick={() => scrollToSection("contact")}>
            Contact
          </button>

          <button
            className="nav-cta"
            onClick={() => scrollToSection("consultation")}
          >
            Discuss Your Matter
          </button>
        </nav>
      </header>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">

          <p className="eyebrow">
            TRUST • INTEGRITY • JUSTICE
          </p>

          <h1>
            Legal Excellence.
            <br />
            Trusted Representation.
          </h1>

          <p className="hero-text">
            Relief Law Company provides professional legal
            representation with integrity, confidentiality and
            a commitment to protecting your legal rights.
          </p>

          <div className="hero-buttons">

            <button
              className="primary-btn"
              onClick={() => scrollToSection("consultation")}
            >
              Discuss Your Legal Matter
            </button>

            <button
              className="secondary-btn"
              onClick={() => scrollToSection("registration")}
            >
              Client Registration
            </button>

          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-section" id="about">

        <div className="section-label">
          ⚖ ABOUT THE FIRM
        </div>

        <div className="about-content">

          <div>
            <p className="eyebrow">
              DEDICATED TO
            </p>

            <h2>
              Your Legal Rights.
            </h2>
          </div>

          <div className="about-text">

            <p>
              Relief Law Company is committed to delivering
              professional and strategic legal solutions for
              individuals, families and businesses.
            </p>

            <p>
              Led by Sardar Safdar Hussain Khan, Advocate, the
              firm focuses on integrity, confidentiality,
              professional responsibility and client-centered
              representation.
            </p>

            <p>
              Our approach is built around understanding each
              client's legal position and providing practical,
              strategic and effective legal assistance.
            </p>

            <button
              className="text-btn"
              onClick={() => scrollToSection("leadership")}
            >
              Meet Our Leadership →
            </button>

          </div>
        </div>
      </section>

      {/* LEADERSHIP */}
      <section className="leadership-section" id="leadership">

        <div className="section-label">
          ⚖ ADVOCATE
        </div>

        <div className="leadership-content">

          <div className="leadership-image">
            <img
              src={ceoImage}
              alt="Sardar Safdar Hussain Khan"
              className="ceo-photo"
            />
          </div>

          <div className="leadership-text">

            <p className="eyebrow">
              LEADERSHIP
            </p>

            <h2>
              Sardar Safdar
              <br />
              Hussain Khan
            </h2>

            <h3>
              Chief Executive Officer · Advocate
            </h3>

            <div className="ceo-highlights">

              <div className="ceo-highlight">
                <strong>Since 2000</strong>
                <span>
                  Professional Legal Practice
                </span>
              </div>

              <div className="ceo-highlight">
                <strong>Visiting Professor</strong>
                <span>
                  University of the Punjab
                </span>
              </div>

              <div className="ceo-highlight">
                <strong>Legal Educator</strong>
                <span>
                  Teaching at Various Law Colleges
                </span>
              </div>

            </div>

            <p>
              With more than two decades of professional
              experience, Sardar Safdar Hussain Khan has been
              leading his legal practice since 2000, providing
              professional legal representation, strategic
              counsel and practical solutions.
            </p>

            <p>
              Alongside his legal practice, he has served as a
              Visiting Professor at the University of the Punjab
              and has contributed to legal education through
              teaching and academic engagement.
            </p>

            <p>
              His professional approach combines extensive
              legal practice and courtroom experience with a
              strong commitment to legal education,
              professional ethics and client-centered
              representation.
            </p>

            <button
              className="primary-btn"
              onClick={() => scrollToSection("consultation")}
            >
              Discuss Your Matter →
            </button>

          </div>
        </div>
      </section>

      {/* PRACTICE AREAS */}
      <section className="practice-section" id="practice">

        <div className="section-heading">

          <p className="eyebrow">
            OUR EXPERTISE
          </p>

          <h2>
            Practice Areas
          </h2>

          <p>
            Comprehensive legal assistance designed around your
            individual legal needs.
          </p>

        </div>

        <div className="practice-grid">

          <div className="practice-card">
            <span>01</span>
            <h3>Civil Litigation</h3>
            <p>
              Professional representation in civil disputes,
              claims and court proceedings.
            </p>
          </div>

          <div className="practice-card">
            <span>02</span>
            <h3>Criminal Law</h3>
            <p>
              Strategic legal representation and assistance
              in criminal matters.
            </p>
          </div>

          <div className="practice-card">
            <span>03</span>
            <h3>Family Law</h3>
            <p>
              Professional guidance in family disputes and
              related legal matters.
            </p>
          </div>

          <div className="practice-card">
            <span>04</span>
            <h3>Constitutional Law</h3>
            <p>
              Representation in constitutional petitions,
              rights and public law matters.
            </p>
          </div>

          <div className="practice-card">
            <span>05</span>
            <h3>Corporate & Commercial</h3>
            <p>
              Legal support for businesses, contracts,
              agreements and commercial matters.
            </p>
          </div>

          <div className="practice-card">
            <span>06</span>
            <h3>Legal Drafting</h3>
            <p>
              Professional preparation of legal documents,
              petitions, agreements and pleadings.
            </p>
          </div>

        </div>
      </section>

      {/* REGISTRATION */}
      <section
        className="registration-section"
        id="registration"
      >

        <div className="form-heading">

          <p className="eyebrow">
            CLIENT REGISTRATION
          </p>

          <h2>
            Register With
            <br />
            Relief Law Company.
          </h2>

          <p>
            Create your client registration request by
            providing the required information below.
          </p>

        </div>

        <div className="registration-layout">

          <div className="payment-box">

            <h3>
              Registration Fee
            </h3>

            <div className="fee">
              Rs. 1,000
            </div>

            <div className="payment-method">
              <strong>Payment Method</strong>
              <span>EasyPaisa</span>
            </div>

            <div className="payment-method">
              <strong>EasyPaisa Account</strong>
              <span>0370-4240894</span>
            </div>

            <p>
              Please send the registration fee of Rs. 1,000
              to the above EasyPaisa account and keep your
              payment receipt or transaction confirmation.
            </p>

            <small>
              Payment status will initially be marked as
              Pending.
            </small>

          </div>

          <form
            className="form-card"
            onSubmit={handleRegistrationSubmit}
          >

            <label>Full Name</label>

            <input
              type="text"
              name="fullName"
              value={registration.fullName}
              onChange={handleRegistrationChange}
              placeholder="Enter your full name"
              required
            />

            <label>Phone Number</label>

            <input
              type="tel"
              name="phone"
              value={registration.phone}
              onChange={handleRegistrationChange}
              placeholder="03XX-XXXXXXX"
              required
            />

            <label>Email Address</label>

            <input
              type="email"
              name="email"
              value={registration.email}
              onChange={handleRegistrationChange}
              placeholder="your@email.com"
              required
            />

            <label>Create Password</label>

            <input
              type="password"
              name="password"
              value={registration.password}
              onChange={handleRegistrationChange}
              placeholder="Create your password"
              required
            />

            <label>Legal Matter</label>

            <select
              name="legalMatter"
              value={registration.legalMatter}
              onChange={handleRegistrationChange}
              required
            >

              <option value="">
                Select your legal matter
              </option>

              <option value="Civil Litigation">
                Civil Litigation
              </option>

              <option value="Criminal Law">
                Criminal Law
              </option>

              <option value="Family Law">
                Family Law
              </option>

              <option value="Constitutional Law">
                Constitutional Law
              </option>

              <option value="Corporate & Commercial">
                Corporate & Commercial
              </option>

              <option value="Legal Drafting">
                Legal Drafting
              </option>

            </select>

            <div className="fee-note">
              <strong>Registration Fee</strong>
              <span>Rs. 1,000</span>
            </div>

            <button
              type="submit"
              className="primary-btn full-btn"
              disabled={registrationLoading}
            >
              {registrationLoading
                ? "Submitting..."
                : "Submit Registration →"}
            </button>

            {registrationMessage && (
              <div className="form-message">
                {registrationMessage}
              </div>
            )}

            <p className="privacy-note">
              Your information will be treated with
              professional confidentiality.
            </p>

          </form>
        </div>
      </section>

      {/* CONSULTATION */}
      <section
        className="consultation-section"
        id="consultation"
      >

        <div className="form-heading">

          <p className="eyebrow">
            LEGAL ASSISTANCE
          </p>

          <h2>
            Tell Us About
            <br />
            Your Legal Matter.
          </h2>

          <p>
            Share the basic details of your legal matter.
            Our team can review your request and determine
            the appropriate next step.
          </p>

        </div>

        <form
          className="form-card consultation-form"
          onSubmit={handleConsultationSubmit}
        >

          <label>Full Name</label>

          <input
            type="text"
            name="fullName"
            value={consultation.fullName}
            onChange={handleConsultationChange}
            placeholder="Enter your full name"
            required
          />

          <label>Phone Number</label>

          <input
            type="tel"
            name="phone"
            value={consultation.phone}
            onChange={handleConsultationChange}
            placeholder="03XX-XXXXXXX"
            required
          />

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            value={consultation.email}
            onChange={handleConsultationChange}
            placeholder="your@email.com"
            required
          />

          <label>Legal Matter</label>

          <select
            name="legalMatter"
            value={consultation.legalMatter}
            onChange={handleConsultationChange}
            required
          >

            <option value="">
              Select your legal matter
            </option>

            <option value="Civil Litigation">
              Civil Litigation
            </option>

            <option value="Criminal Law">
              Criminal Law
            </option>

            <option value="Family Law">
              Family Law
            </option>

            <option value="Constitutional Law">
              Constitutional Law
            </option>

            <option value="Corporate & Commercial">
              Corporate & Commercial
            </option>

            <option value="Legal Drafting">
              Legal Drafting
            </option>

          </select>

          <label>
            Describe Your Legal Issue
          </label>

          <textarea
            name="description"
            value={consultation.description}
            onChange={handleConsultationChange}
            placeholder="Briefly explain your legal matter..."
            rows="6"
            required
          />

          <button
            type="submit"
            className="primary-btn full-btn"
            disabled={consultationLoading}
          >
            {consultationLoading
              ? "Submitting..."
              : "Submit Consultation Request →"}
          </button>

          {consultationMessage && (
            <div className="form-message">
              {consultationMessage}
            </div>
          )}

          <p className="privacy-note">
            Your information will be treated with
            professional confidentiality.
          </p>

        </form>
      </section>

      {/* CONTACT */}
      <section
        className="contact-section"
        id="contact"
      >

        <div className="contact-grid">

          <div className="contact-card">
            <span>CALL / WHATSAPP</span>

            <strong>0334-4403142</strong>

            <div className="contact-buttons">

              <a href="tel:03344403142">
                ☎ Call
              </a>

              <a
                href="https://wa.me/923344403142"
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>

            </div>
          </div>

          <div className="contact-card">
            <span>CALL / WHATSAPP</span>

            <strong>0300-4415038</strong>

            <div className="contact-buttons">

              <a href="tel:03004415038">
                ☎ Call
              </a>

              <a
                href="https://wa.me/923004415038"
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>

            </div>
          </div>

          <div className="contact-card">

            <span>EMAIL</span>

            <strong>
              relieflawcompany@gmail.com
            </strong>

            <a href="mailto:relieflawcompany@gmail.com">
              Send Email
            </a>

          </div>

          <div className="contact-card">

            <span>OFFICE</span>

            <strong>
              Mozang Adda, Ali Plaza
            </strong>

            <p>
              First Floor, Office No. 13
            </p>

          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-brand">

          <span>⚖</span>

          <div>

            <strong>
              RELIEF LAW COMPANY
            </strong>

            <p>
              Professional Legal Representation
            </p>

          </div>

        </div>

        <div className="footer-contact">

          <span>CONTACT</span>

          <p>0334-4403142</p>
          <p>0300-4415038</p>
          <p>relieflawcompany@gmail.com</p>

        </div>

        <div className="footer-office">

          <span>OFFICE</span>

          <p>
            Mozang Adda, Ali Plaza
            <br />
            First Floor, Office No. 13
          </p>

        </div>

      </footer>

    </div>
  );
}

export default App;
