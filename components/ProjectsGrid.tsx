import { useRef, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { github, Github, Asterisk } from './Brand'

const projects = [
  {
    name: 'Campus Lost & Found',
    preview: '/campus-find.webp',
    repo: 'Lost-Found',
    url: 'https://lost-found-woad.vercel.app/',
    type: 'Campus utility',
    summary:
      'A campus search tool that matches lost items with found reports, even when the descriptions differ.',
    stack: ['TypeScript', 'React', 'Node.js', 'Express', 'Supabase', 'Gemini'],
    details: [
      [
        'The problem',
        'A student loses a black backpack. Someone else finds it and lists it as a dark rucksack. Searching for an exact phrase could miss the match.',
      ],
      [
        'Finding a match',
        'The app compares the meaning of the two descriptions using Gemini embeddings. Category, colour, brand, location and time help rank the suggestions. A text comparison takes over if the AI service is unavailable.',
      ],
      [
        'Returning an item',
        'Students can review possible matches, submit a claim and follow its progress. The Express API connects reports and claims to Supabase.',
      ],
    ],
  },
  {
    name: 'IQ Arena',
    preview: '/iq-arena.webp',
    repo: 'IQ_Arena',
    url: 'https://iq-arena-two.vercel.app/',
    type: 'Interactive quiz',
    summary: 'A timed quiz with shareable challenges and a leaderboard for each group of friends.',
    stack: ['TypeScript', 'React', 'Node.js', 'Express', 'Firebase'],
    details: [
      [
        'The idea',
        'Turn a solo quiz into a challenge that friends can join at different times. One link keeps their results together.',
      ],
      [
        'On the clock',
        'Each question has a 20-second timer. The React interface keeps the current question, answer selection and countdown in sync as the player moves through the quiz.',
      ],
      [
        'Comparing scores',
        'The backend groups results by challenge ID. Opening a shared link brings up the right leaderboard, so each group of friends can compare scores.',
      ],
    ],
  },
]

type Project = (typeof projects)[number]
function Preview({ project }: { project: Project }) {
  return (
    <span className={`preview ${project.repo}`}>
      <span className="screen">
        <span aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <img
          loading="lazy"
          src={project.preview}
          width="1360"
          height="900"
          alt={project.name + ' landing page'}
        />
      </span>
    </span>
  )
}

export default function ProjectsGrid() {
  const [selected, setSelected] = useState<Project>()
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <section className="section wrap" id="work" aria-labelledby="work-title">
      <div className="eyebrow">
        <Asterisk />
        Portfolio
      </div>
      <div className="section-title">
        <h2 id="work-title">
          Selected <em>projects.</em>
        </h2>
        <a className="plain" href={github + '?tab=repositories'} target="_blank" rel="noreferrer">
          All repositories <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="projects">
        {projects.map((project) => (
          <article key={project.name}>
            <button
              className="project"
              aria-label={'Explore ' + project.name}
              aria-haspopup="dialog"
              onPointerMove={(e) => {
                if (
                  e.pointerType === 'touch' ||
                  matchMedia('(prefers-reduced-motion: reduce)').matches
                )
                  return
                const box = e.currentTarget.getBoundingClientRect()
                const x = (e.clientX - box.left) / box.width - 0.5
                const y = (e.clientY - box.top) / box.height - 0.5
                e.currentTarget.style.setProperty('--rx', -y * 17 + 'deg')
                e.currentTarget.style.setProperty('--ry', x * 23 + 'deg')
              }}
              onClick={() => {
                setSelected(project)
                dialog.current!.showModal()
                dialog.current!.scrollTop = 0
              }}
            >
              <Preview project={project} />
              <span className="project-title">
                {project.name}{' '}
                <span className="round">
                  <ArrowUpRight />
                </span>
              </span>
            </button>
            <p>{project.summary}</p>
            <div className="resources">
              <a className="plain" href={project.url} target="_blank" rel="noreferrer">
                Live site <ArrowUpRight size={16} />
              </a>
              <a
                className="plain"
                href={github + '/' + project.repo}
                target="_blank"
                rel="noreferrer"
              >
                Source code <ArrowUpRight size={16} />
              </a>
            </div>
          </article>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="project-name"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close()
        }}
      >
        <div className="sheet">
          <div className="sheet-top">
            <span className="eyebrow">{selected?.type}</span>
            <button
              className="round"
              aria-label="Close project"
              onClick={() => dialog.current!.close()}
            >
              <X size={20} />
            </button>
          </div>
          {selected && (
            <>
              <h2 id="project-name">{selected.name}</h2>
              <div className="tools">
                {selected.stack.map((tool) => (
                  <span key={tool}>{tool}</span>
                ))}
              </div>
              {selected.details.map(([title, copy]) => (
                <div className="detail" key={title}>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              ))}
              <div className="actions">
                <a className="pill primary" href={selected.url} target="_blank" rel="noreferrer">
                  Visit site <ArrowUpRight size={18} />
                </a>
                <a
                  className="plain"
                  href={github + '/' + selected.repo}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github /> Source code
                </a>
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  )
}
