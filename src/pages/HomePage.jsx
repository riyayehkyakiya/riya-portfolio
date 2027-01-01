import { useRef } from 'react';
import HeroStory from '../components/HeroStory';
import Footer from '../components/Footer';

export default function HomePage() {
  const footerRef = useRef(null);

  return (
    <>
      <main className="rd-home-main">
        <HeroStory footerRef={footerRef} />
      </main>
      <div
        ref={footerRef}
        className="rd-home-footer-wrap is-inactive"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 30,
          opacity: 0,
          visibility: 'hidden',
          transform: 'translateY(10px)',
          pointerEvents: 'none',
          willChange: 'opacity, transform',
        }}
      >
        <Footer />
      </div>
    </>
  );
}


