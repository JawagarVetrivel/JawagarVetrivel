export function Mark() {
  return (
    <a className="mark" href="#home" aria-label="Jawagar Vetrivel home">
      JV<span>.</span>
    </a>
  )
}

export function Asterisk() {
  return (
    <svg className="asterisk" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          stroke="currentColor"
          strokeWidth="2.6"
          transform={`rotate(${i * 30} 12 12)`}
          d="M0 12H24"
        />
      ))}
    </svg>
  )
}

export const github = 'https://github.com/JawagarVetrivel'
export const linkedin = 'https://www.linkedin.com/in/jawagar-vetri-42a608285/'

export function Github() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55v-2.14c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.09 1.77 1.2 1.77 1.2 1.02 1.76 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.68 0-1.26.45-2.29 1.18-3.1-.12-.3-.51-1.47.12-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.24 2.75.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.7 5.39-5.26 5.67.42.36.78 1.06.78 2.14v3.14c0 .3.21.66.8.55A11.5 11.5 0 0 0 12 .8Z" />
    </svg>
  )
}
export function Linkedin() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M1 3a2 2 0 0 1 2-2h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2zm3.1 6.4v10.3h3.42V9.4zm1.7-5.15a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 1 0 0-3.94zm4 5.15v10.3h3.43V14.6c0-1.35.25-2.66 1.94-2.66 1.68 0 1.7 1.54 1.7 2.74v5.02h3.42v-5.65c0-2.78-.59-4.9-3.85-4.9-1.57 0-2.61.85-3.04 1.67h-.05V9.4z"
      />
    </svg>
  )
}
