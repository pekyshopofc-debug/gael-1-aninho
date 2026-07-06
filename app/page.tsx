import FunBackground from "@/components/FunBackground";
import TopBar from "@/components/TopBar";
import HeroSection from "@/components/HeroSection";
import Countdown from "@/components/Countdown";
import RSVPForm from "@/components/RSVPForm";
import Footer from "@/components/Footer";
import SoundToggle from "@/components/SoundToggle";

export default function Home() {
  return (
    <main className="relative mx-auto w-full max-w-[460px] px-3 pt-3.5 pb-8 sm:px-4">
      <FunBackground />
      <div className="relative z-10">
        <TopBar />
        <HeroSection />
        <Countdown />
        <RSVPForm />
        <Footer />
      </div>
      <SoundToggle />
    </main>
  );
}
