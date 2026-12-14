import "./resume-link.css";

export const RESUME_URL =
  "https://drive.google.com/file/d/1lmCI-BKfVbO5KUGaaqw_Ghcbr7lNYAj_/view?usp=drivesdk";

/* Outlined "Resume ↗" pill: the same white-outlined pill and arrow as the
   project card's "Open ↗" cursor, opening the resume in a new tab. */
export function ResumeLink({
  className = "",
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <a
      className={`resume-link ${className}`.trim()}
      href={RESUME_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
    >
      Resume
      <svg
        className="resume-link-arrow"
        viewBox="0 0 12 12"
        width="12"
        height="12"
        aria-hidden="true"
      >
        <path d="M1.5 10.5 10.5 1.5M4 1.5h6.5V8" />
      </svg>
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
