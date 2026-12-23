import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ProjectsGrid from './components/ProjectsGrid'
import Footer from './components/Footer'
import { Asterisk } from './components/Brand'
import { Braces, Database, Layers3, Terminal } from 'lucide-react'
import './index.css'

const skills = [
  { label: 'Frontend', tools: 'TypeScript, JavaScript, React, HTML, CSS', icon: Braces },
  { label: 'Backend', tools: 'Node.js, Express, Python', icon: Layers3 },
  { label: 'Data', tools: 'PostgreSQL, Supabase, Firebase', icon: Database },
  { label: 'Tools', tools: 'Git, Linux, Vite, Vercel', icon: Terminal },
]

export default function App() {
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
          <div className="profile">
            <div>
              <div className="eyebrow">
                <Asterisk />
                About me
              </div>
              <h2 id="about-title">
                Hey, I’m <em>Jawagar.</em>
              </h2>
              <p>
                I’m a web development enthusiast in the third year of my B.Tech. I have a soft spot
                for animation and interactive design.
              </p>
              <p>
                The part I love most about coding is going from “What if the stars followed my
                cursor?” to watching a little constellation move across the screen.
              </p>
              <p>
                I’m just as curious about what happens behind the scenes. When I click a button, I
                want to know how the request travels from my browser to the server, to the database
                and back.
              </p>
            </div>
            <dl aria-label="Technical skills">
              {skills.map(({ label, tools, icon: Icon }) => (
                <div key={label}>
                  <dt>
                    <Icon size={21} strokeWidth={1.55} />
                    {label}
                  </dt>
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
