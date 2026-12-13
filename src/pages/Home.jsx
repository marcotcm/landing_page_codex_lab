import ClickSpark from '../components/reactbits/ClickSpark';
import ScrollVelocity from '../components/reactbits/ScrollVelocity';
import ScrollProgress from '../components/ui/ScrollProgress';
import Navbar from '../components/layout/Navbar';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Services from '../sections/Services';
import WhyUs from '../sections/WhyUs';
import Process from '../sections/Process';
import UseCases from '../sections/UseCases';
import Faq from '../sections/Faq';
import FinalCta from '../sections/FinalCta';
import Footer from '../components/layout/Footer';
import WhatsAppFloat from '../components/ui/WhatsAppFloat';

const VELOCITY_ROWS = [
  'SIN EXCEL ROTO · OPERACIÓN OFFLINE · MULTIMONEDA USD / BS · AUTOMATIZACIÓN REAL',
  'SOFTWARE A LA MEDIDA · IA APLICADA · MARACAIBO, ZULIA · SOPORTE DIRECTO',
];

export default function Home() {
  return (
    <ClickSpark
      sparkColor={['#00d4ff', '#25d366', '#a78bfa', '#fbbf24']}
      sparkSize={11}
      sparkRadius={26}
      sparkCount={8}
    >
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <ScrollVelocity
          texts={VELOCITY_ROWS}
          velocity={56}
          skewAmount={5}
          outlineAlternate
          draggable
          pauseOnHover
        />
        <About />
        <Services />
        <WhyUs />
        <Process />
        <UseCases />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <WhatsAppFloat />
    </ClickSpark>
  );
}
