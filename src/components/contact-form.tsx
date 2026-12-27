"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import {
  OTHER_PROJECT,
  contactEmail,
  contactError,
  contactFields,
  emptyContact,
  maxLength,
  projectTypes,
  type ContactField,
  type ContactValues,
} from "@/lib/contact";
import "./contact-form.css";

type Status = "idle" | "sending" | "sent" | "failed";
type Errors = Partial<Record<ContactField, string>>;

const fieldId = (field: ContactField) => `contact-${field}`;

/* The contact section's form. Fields are checked when you leave them, never
   while you first type, and an error clears as soon as you edit. If sending
   fails, everything typed stays and can go by email or WhatsApp instead. */
export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(emptyContact);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const sentRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const again = useRef(false);

  // Keep keyboard and screen reader users in place when the view swaps.
  useEffect(() => {
    if (status === "sent") sentRef.current?.focus();
    else if (status === "idle" && again.current) {
      again.current = false;
      nameRef.current?.focus();
    }
  }, [status]);

  const setError = (field: ContactField, error: string | null) =>
    setErrors((all) => ({ ...all, [field]: error ?? undefined }));

  /* Everything a field needs besides its type and label. */
  const bind = (field: ContactField) => ({
    id: fieldId(field),
    name: field,
    value: values[field],
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${fieldId(field)}-error` : undefined,
    onChange: (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => {
      const { value } = event.target;
      setValues((all) => ({ ...all, [field]: value }));
      setError(field, null);
    },
    onBlur: () => setError(field, contactError(field, values)),
  });

  const errorFor = (field: ContactField) =>
    errors[field] && (
      <p className="contact-error" id={`${fieldId(field)}-error`} role="alert">
        {errors[field]}
      </p>
    );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const found: Errors = {};
    for (const field of contactFields) {
      const error = contactError(field, values);
      if (error) found[field] = error;
    }
    setErrors(found);
    const first = contactFields.find((field) => found[field]);
    if (first) {
      document.getElementById(fieldId(first))?.focus();
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(20_000),
      });
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <div className="contact-card contact-sent">
        <h3 ref={sentRef} tabIndex={-1}>
          Got it, <span>thank you.</span>
        </h3>
        <p>
          Your message is in my inbox. I’ll reply to{" "}
          <strong>{values.email.trim()}</strong>.
        </p>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => {
            again.current = true;
            setValues(emptyContact);
            setStatus("idle");
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  const draft = contactEmail(values);
  return (
    <form
      className="contact-card"
      aria-label="Contact form"
      noValidate
      onSubmit={submit}
    >
      <div className="contact-field">
        <label htmlFor={fieldId("name")}>Name</label>
        <input
          {...bind("name")}
          ref={nameRef}
          type="text"
          autoComplete="name"
          maxLength={maxLength.name}
          required
        />
        {errorFor("name")}
      </div>
      <div className="contact-field">
        <label htmlFor={fieldId("email")}>Email</label>
        <input
          {...bind("email")}
          type="email"
          autoComplete="email"
          maxLength={maxLength.email}
          required
        />
        {errorFor("email")}
      </div>
      <div className="contact-field">
        <label htmlFor={fieldId("phone")}>
          Phone number <span>(optional)</span>
        </label>
        <input
          {...bind("phone")}
          type="tel"
          autoComplete="tel"
          maxLength={maxLength.phone}
        />
        {errorFor("phone")}
      </div>
      <div className="contact-field">
        <label htmlFor={fieldId("projectType")}>Project type</label>
        <select {...bind("projectType")} required>
          <option value="" disabled hidden>
            Choose one
          </option>
          {projectTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {errorFor("projectType")}
      </div>
      {values.projectType === OTHER_PROJECT && (
        <div className="contact-field contact-wide">
          <label htmlFor={fieldId("otherType")}>
            What kind of project is it? <span>(optional)</span>
          </label>
          <input
            {...bind("otherType")}
            type="text"
            maxLength={maxLength.otherType}
          />
          {errorFor("otherType")}
        </div>
      )}
      <div className="contact-field contact-wide">
        <label htmlFor={fieldId("message")}>Message</label>
        <textarea
          {...bind("message")}
          rows={5}
          maxLength={maxLength.message}
          required
        />
        {errorFor("message")}
      </div>
      {status === "failed" && (
        <p className="contact-failed contact-wide" role="alert">
          Your message didn’t go through, but it’s still here. Try again, or
          send it{" "}
          <a
            href={`mailto:${site.email}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.text)}`}
          >
            by email
          </a>{" "}
          or{" "}
          <a
            href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(draft.text)}`}
            target="_blank"
            rel="noreferrer"
          >
            on WhatsApp
          </a>
          .
        </p>
      )}
      <button
        type="submit"
        className="button contact-submit"
        aria-disabled={status === "sending" || undefined}
        // Keep focus in the field while the button is pressed: otherwise its
        // blur error appears mid-click, moves the button and loses the click.
        onMouseDown={(event) => event.preventDefault()}
      >
        {status === "sending" ? "Sending…" : "Send message"}
        <img src="/assets/aa06c.svg" width="24" height="24" alt="" />
      </button>
    </form>
  );
}
