import { ContactForm } from "@/components/contact-form";
import "./contact-section.css";

/* The contact form, centred on its own right above the footer on every page
   (site-footer.tsx renders it). Every "Contact" link lands here. */
export function ContactSection() {
  return (
    <section
      id="contact"
      className="contact-section"
      aria-labelledby="contact-title"
    >
      <p className="section-label">[/say hello]</p>
      <h2 id="contact-title">
        Tell me about <span>your project.</span>
      </h2>
      <ContactForm />
    </section>
  );
}
