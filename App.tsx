
import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Work from './components/Work';
import Reviews from './components/Reviews';
import Process from './components/Process';
import Contact from './components/Contact';
import AIPlanner from './components/AIPlanner';
import ScrollReveal from './components/ScrollReveal';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <div className="bg-white dark:bg-neutral-950 min-h-screen text-neutral-900 dark:text-white selection:bg-orange-500 selection:text-white transition-colors duration-300">
          <Navbar />
          
          <main>
            <Hero />

            <ScrollReveal id="services">
              <Services />
            </ScrollReveal>

            <ScrollReveal id="work">
              <Work />
            </ScrollReveal>

            <ScrollReveal animation="fade-in">
              <Reviews />
            </ScrollReveal>

            <ScrollReveal id="process">
              <Process />
            </ScrollReveal>

            <ScrollReveal id="planner">
              <AIPlanner />
            </ScrollReveal>

            <ScrollReveal id="contact" animation="fade-in">
              <Contact />
            </ScrollReveal>
          </main>
        </div>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
