import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ProjectsGrid from './components/ProjectsGrid'
import Footer from './components/Footer'
import { Asterisk } from './components/Brand'
import './index.css'

const skills = [
  ['Frontend', 'TypeScript, JavaScript, React, HTML, CSS'],
  ['Backend', 'Node.js, Express, Python'],
  ['Data', 'PostgreSQL, Supabase, Firebase'],
  ['Tools', 'Git, Linux, Vite, Vercel'],
]

export default function App() {
  return (
    <div id="home">
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Navbar />
      <main>
        <Hero />
        <ProjectsGrid />
        <section className="section wrap about" id="about" aria-labelledby="about-title">
          <div className="eyebrow">
            <Asterisk />
            02 / About
          </div>
          <h2 id="about-title">
            About me<span>.</span>
          </h2>
          <div className="profile">
            <div>
              <p>I’m Jawagar, a third-year B.Tech student in Chennai, India.</p>
              <p>
                I like working on both sides of a web app. With IQ Arena, that meant working out how
                a quiz should feel on a small screen and how to keep the right scores on each
                leaderboard.
              </p>
              <p>
                Away from the browser, I’m interested in how operating systems and filesystems work.
              </p>
            </div>
            <dl aria-label="Technical skills">
              {skills.map(([label, tools]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{tools}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
