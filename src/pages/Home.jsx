import Hero from '../sections/Hero'
import About from '../sections/About'
import Skills from '../sections/Skills'
import Data from '../sections/Data'
import Process from '../sections/Process'
import Projects from '../sections/Projects'
import Contact from '../sections/Contact'
import Footer from '../components/layout/Footer'
import ScrollBand from '../components/ui/ScrollBand'

export default function Home({ ready }) {
  return (
    <main>
      <Hero ready={ready} />
      <About />
      <Skills />
      <ScrollBand rows={[['Design', 'Develop', 'Analyse', 'Deploy'], ['React', 'Node.js', 'Python', 'SQL', 'Docker']]} />
      <Data />
      <Process />
      <Projects />
      <ScrollBand rows={[["Let's talk", 'Build', 'Ship', 'Grow']]} />
      <Contact />
      <Footer />
    </main>
  )
}
