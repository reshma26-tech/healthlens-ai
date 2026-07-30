import Hero from "../components/Hero.jsx";
import MythLibrary from "../components/MythLibrary.jsx";
import Dashboard from "../components/Dashboard.jsx";
import DailyQuiz from "../components/DailyQuiz.jsx";
import About from "../components/About.jsx";
import FAQ from "../components/FAQ.jsx";
import Contact from "../components/Contact.jsx";

export default function Home() {
  return (
    <main>
      <Hero />
      <MythLibrary />
      <Dashboard />
      <DailyQuiz />
      <About />
      <FAQ />
      <Contact />
    </main>
  );
}
