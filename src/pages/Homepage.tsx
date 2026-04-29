import { Link } from 'react-router-dom';
import AnimatedHeading from '../components/AnimatedHeading';
import FadeIn from '../components/FadeIn';
import { Button } from '../components/ui/button';

export default function Homepage() {
  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#1f1633]">
      <div className="absolute inset-0 bg-[#1f1633]/60 z-10" />
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source
          src="https://res.cloudinary.com/dnemeq7mr/video/upload/v1777219659/sc0pgqx3jvo6be1aa6nk.mp4"
          type="video/mp4"
        />
      </video>

      <div className="relative z-10 flex flex-col min-h-screen">
        <nav className="px-6 md:px-8 xl:px-16 py-6">
          <div className="liquid-glass rounded-[12px] px-4 py-2 flex items-center justify-between">
            <Link to="/">
              <img src="/logo_white.png" alt="dëkkal" className="h-8 w-auto" />
            </Link>

            <div className="flex gap-8">
              <Link to="/story" className="text-white text-sm font-medium hover:text-brand-lime transition-colors">
                Story
              </Link>
              <Link to="/data" className="text-white text-sm font-medium hover:text-brand-lime transition-colors">
                Our Data
              </Link>
            </div>

            <Link to="/dashboard">
              <Button size="sm" variant="accent">Get Started</Button>
            </Link>
          </div>
        </nav>

        <div className="flex-1 flex flex-col justify-end px-6 md:px-8 xl:px-16 pb-12 md:pb-16 xl:pb-16">
          <div className="flex flex-wrap items-end gap-8">
            <div className="flex-1 min-w-[280px]">
              <h1 className="font-normal text-4xl md:text-6xl xl:text-7xl text-white leading-tight tracking-tight mb-4">
                <AnimatedHeading text="Shaping tomorrow with" />
                <AnimatedHeading text="vision and action" />
              </h1>

              <FadeIn delay={800} duration={1000}>
                <p className="text-base md:text-xl text-white/60 mb-5">
                  We predict the future so you can make the right decisions.
                </p>
              </FadeIn>

              <FadeIn delay={1200} duration={1000}>
                <div className="flex flex-wrap gap-4">
                  <Link to="/dashboard">
                    <Button size="lg" variant="accent">Get Started</Button>
                  </Link>
                  <Link to="/story">
                    <Button variant="outline" size="lg">Learn more</Button>
                  </Link>
                </div>
              </FadeIn>
            </div>

            <div className="flex items-end">
              <FadeIn delay={1400} duration={1000}>
                <div className="liquid-glass rounded-full px-6 py-3">
                  <p className="text-lg md:text-xl xl:text-2xl font-light text-white whitespace-nowrap">
                    Predicting. AI Forecast. Insuring.
                  </p>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}