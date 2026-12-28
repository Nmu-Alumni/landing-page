import AboutNetwork from "../../components/pages/home-comps/about-network/AboutNetwork";
import AlumniSlideshow from "../../components/pages/home-comps/alumni-slideshow/AlumniSlideshow";
import CallToAction from "../../components/pages/home-comps/call-to-action/CallToAction";
import FeaturedAlumni from "../../components/pages/home-comps/featured-alumni/FeaturedAlumni";
import Hero from "../../components/pages/home-comps/hero/Hero";
import Spotlight from "../../components/pages/home-comps/spotlight/Spotlight";
import LeadersCarousel from "../../components/pages/home-comps/leaders-carousel/LeadersCarousel";
import QuickLinks from "../../components/pages/home-comps/quick-links/QuickLinks";
import UpcomingEvents from "../../components/pages/home-comps/upcoming-events/UpcomingEvents";

// "Pioneers of Maritime Excellence" (featured alumni) is hidden for now. Set to true to show it again.
const SHOW_FEATURED_ALUMNI = false;

const Home = () => {
  return (
    <div>
      <Hero />
      <QuickLinks />
      <AboutNetwork />
      <AlumniSlideshow />
      <Spotlight />
      {SHOW_FEATURED_ALUMNI && <FeaturedAlumni />}
      <LeadersCarousel />
      <UpcomingEvents />
      <CallToAction />
    </div>
  );
};

export default Home;
