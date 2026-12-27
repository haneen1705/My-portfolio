import { site } from "@/data/site";
import { ContactForm } from "@/components/contact-form";
import { RESUME_URL } from "@/components/resume-link";
import "./contact-section.css";

/* The contact section, centred on its own right above the footer on every
   page (site-footer.tsx renders it). Every "Contact" link lands here. */
export function ContactSection() {
  return (
    <section
      id="contact"
      className="contact-section"
      aria-labelledby="contact-title"
    >
      <p className="section-label">[/contact]</p>
      <h2 id="contact-title">
        Have a project? <span>Let’s talk.</span>
      </h2>
      <ContactForm />
      <div className="contact-direct">
        <p>Or reach me directly</p>
        <div className="contact-direct-actions">
          <a
            className="button button-secondary"
            href={`https://wa.me/${site.whatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.6Z" />
              <path d="M9 8.8c0 3.3 2.9 6.2 6.2 6.2l1.1-1.4-1.9-1-.9.8a4.6 4.6 0 0 1-2.9-2.9l.8-.9-1-1.9Z" />
            </svg>
          </a>
          <a
            className="button button-secondary"
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            View resume
            <svg
              width="16"
              height="16"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M1.5 10.5 10.5 1.5M4 1.5h6.5V8" />
            </svg>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </div>
        <a className="contact-email" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </div>
    </section>
  );
}
