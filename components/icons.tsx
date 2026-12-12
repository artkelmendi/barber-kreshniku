type P = { className?: string };

export const Arrow = ({ className = "" }: P) => (
  <svg className={`arr ${className}`} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
    <path d="M1 7h11M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const ArrowDown = ({ className = "" }: P) => (
  <svg className={className} width="12" height="14" viewBox="0 0 12 14" fill="none" aria-hidden>
    <path d="M6 1v11M2 8l4 4 4-4" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const Phone = ({ className = "" }: P) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      d="M5 3h3.5l1.7 4.6-2.4 1.5a11 11 0 0 0 5.1 5.1l1.5-2.4L19 13.5V17a2 2 0 0 1-2.2 2A15 15 0 0 1 3 5.2 2 2 0 0 1 5 3Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
);

export const Insta = ({ className = "" }: P) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
  </svg>
);

export const Pin = ({ className = "" }: P) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);

export const Star = ({ className = "" }: P) => (
  <svg className={className} width="13" height="13" viewBox="0 0 24 24" aria-hidden>
    <path
      fill="currentColor"
      d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8L12 2.5Z"
    />
  </svg>
);

export const Scissors = ({ className = "" }: P) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
    <circle cx="6" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="6" cy="17.5" r="3" stroke="currentColor" strokeWidth="1.6" />
    <path d="M8.4 8.3 20 18.5M8.4 15.7 20 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const Razor = ({ className = "" }: P) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M3 14 14.5 3.5l3 3L7 17.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="m9.5 15 6 5.5h4l-6.5-7" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

export const Close = ({ className = "" }: P) => (
  <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
