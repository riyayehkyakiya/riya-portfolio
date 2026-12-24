import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import HeroStory from '../components/HeroStory';
import WorkSection from '../components/WorkSection';
import PracticeSection from '../components/PracticeSection';
import AboutSection from '../components/AboutSection';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const mainRef = useRef(null);

  // Subtle taste-skill editorial reveals (14px rise, calm ease, once — never over-animated)
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const targets = gsap.utils.toArray('.rd-reveal-head');
      targets.forEach((el) => {
        gsap.from(el, {
          y: 16,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    },
    { scope: mainRef }
  );

  return (
    <main ref={mainRef} className="rd-home-main">
      <HeroStory />
      <WorkSection />
      <PracticeSection />
      <AboutSection />
    </main>
  );
}
