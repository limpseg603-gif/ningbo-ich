import { MotionConfig } from 'motion/react';
import { ScrollProgress, Header, Footer, ToTop } from './Chrome.jsx';

export default function PageShell({ active, children }) {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <Header active={active} />
      <main id="main">{children}</main>
      <Footer />
      <ToTop />
    </MotionConfig>
  );
}
