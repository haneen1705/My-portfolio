import { services } from "@/data/services";

/* The contact form's fields and rules, shared by the form in the footer
   (contact-form.tsx) and the route that emails it (api/contact/route.ts). */

export const OTHER_PROJECT = "Something else";
export const projectTypes = [...services.map((s) => s.title), OTHER_PROJECT];

export type ContactValues = {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  /** Free text, only used when projectType is OTHER_PROJECT. */
  otherType: string;
  message: string;
};
export type ContactField = keyof ContactValues;

/** In the order they appear, so the first error is the first one on screen. */
export const contactFields: ContactField[] = [
  "name",
  "email",
  "phone",
  "projectType",
  "otherType",
  "message",
];

export const maxLength: Record<ContactField, number> = {
  name: 100,
  email: 254,
  phone: 40,
  projectType: 60,
  otherType: 120,
  message: 5000,
};

export const emptyContact: ContactValues = {
  name: "",
  email: "",
  phone: "",
  projectType: "",
  otherType: "",
  message: "",
};

/** The message to show for one field, or null when it's fine. */
export function contactError(
  field: ContactField,
  values: ContactValues,
): string | null {
  const value = values[field].trim();
  if (value.length > maxLength[field])
    return `Keep this under ${maxLength[field]} characters.`;
  switch (field) {
    case "name":
      return value ? null : "Add your name.";
    case "email":
      return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(value)
        ? null
        : "Enter an email like name@example.com.";
    case "phone": {
      // Optional. Any country, any digits (Arabic numerals too).
      if (!value) return null;
      const digits = value.match(/\p{Nd}/gu)?.length ?? 0;
      return /^[\p{Nd}\s()+.\-]+$/u.test(value) && digits >= 7 && digits <= 15
        ? null
        : "Enter a number like +20 100 123 4567, or leave it empty.";
    }
    case "projectType":
      return projectTypes.includes(value) ? null : "Choose a project type.";
    case "message":
      return value ? null : "Write a few words about your project.";
    default:
      return null;
  }
}

/** The email's subject and text, also used for the "email it instead" link. */
export function contactEmail(values: ContactValues) {
  const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
  const other = oneLine(values.otherType);
  const type =
    values.projectType === OTHER_PROJECT && other
      ? `${OTHER_PROJECT}: ${other}`
      : values.projectType;
  return {
    subject: `New project: ${type}, from ${oneLine(values.name)}`,
    text: [
      `Name: ${oneLine(values.name)}`,
      `Email: ${oneLine(values.email)}`,
      `Phone: ${oneLine(values.phone) || "not given"}`,
      `Project type: ${type}`,
      "",
      values.message.trim(),
    ].join("\n"),
  };
}
