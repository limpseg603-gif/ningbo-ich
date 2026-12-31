import { MotionConfig } from 'motion/react';
import { ScrollProgress, Header, Footer, ToTop } from './components/Chrome.jsx';
import Hero from './components/Hero.jsx';
import Entries from './components/Entries.jsx';
import Carousel from './components/Carousel.jsx';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <Header />
      <main id="main">
        <Hero />
        <Entries />
        <Carousel />
      </main>
      <Footer />
      <ToTop />
    </MotionConfig>
  );
}
