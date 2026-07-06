import TopBar from "@/components/TopBar";
import HeroSection from "@/components/HeroSection";
import InviteTicket from "@/components/InviteTicket";
import Countdown from "@/components/Countdown";
import RSVPForm from "@/components/RSVPForm";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="starfield relative mx-auto w-full max-w-[460px] px-3 pt-3.5 pb-8 sm:px-4">
      <TopBar />
      <HeroSection />
      <InviteTicket />
      <Countdown />
      <RSVPForm />
      <Footer />
    </main>
  );
}
