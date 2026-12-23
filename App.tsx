import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ProjectsGrid from './components/ProjectsGrid'
import Footer from './components/Footer'
import { useCursorFollower } from './components/useCursorFollower'
import './index.css'

const skills = [
  ['Frontend', 'React, TypeScript, JavaScript, HTML, CSS'],
  ['Backend', 'Node.js, Express, Python'],
  ['Data', 'PostgreSQL, Supabase, Firebase'],
  ['Tools', 'Git, Linux, Vite, Vercel'],
]

export default function App() {
  useCursorFollower()
  return (
    <div id="home">
      <a className="skip" href="#work">
        Skip to projects
      </a>
      <Navbar />
      <main>
        <Hero />
        <ProjectsGrid />
        <section className="section wrap about" id="about" aria-labelledby="about-title">
          <div>
            <h2 id="about-title">Hey, I’m Jawagar.</h2>
            <p>
              I’m pursuing my B.Tech in Chennai, India. What I love about web development is that I
              can turn an idea into something a friend can try with a single click.
            </p>
            <p>
              I’m happiest when I get to explore both sides of a website. I can spend an afternoon
              getting a ripple to follow a cursor, then get just as curious about how the server
              handles a request.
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
        </section>
      </main>
      <Footer />
    </div>
  )
}
