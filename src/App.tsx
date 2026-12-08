import { useEffect, useState } from "react"
import AboutPage from "./AboutPage"
import AdultTrips from "./AdultTrips"
import ContactPage from "./ContactPage"
import PortalPage from "./portal/PortalPage"
import { SiteFooter, SiteHeader } from "./SiteChrome"
import YouthTrips from "./YouthTrips"

const assets = `${import.meta.env.BASE_URL}assets`

const images = {
  hero: `${assets}/real/home-sea-turtle.jpg`,
  mission: `${assets}/real/forest-travelers.jpg`,
  community: `${assets}/real/cuba-street.jpg`,
  innovation: `${assets}/real/adult-travelers.jpg`,
  environment: `${assets}/real/field-learning.jpg`,
  marine: `${assets}/real/galapagos-turtle.jpg`,
  channelIslands: `${assets}/real/beach-travelers.jpg`,
  alumni: `${assets}/real/rachel-alumni-interview.avif`,
}

const icons = {
  arrowDark: `${assets}/0488b.svg`,
  arrowLight: `${assets}/87f08.svg`,
  users: `${assets}/3c68a.svg`,
  lightbulb: `${assets}/2f469.svg`,
  leaf: `${assets}/eb571.svg`,
  shield: `${assets}/a39f1.svg`,
  graduation: `${assets}/05635.svg`,
  diamond: `${assets}/e7315.svg`,
}

type ButtonLinkProps = {
  children: React.ReactNode
  light?: boolean
  outline?: boolean
  href: string
}

function ButtonLink({ children, light, outline, href }: ButtonLinkProps) {
  return (
    <a
      className={`button ${light ? "button-light" : ""} ${
        outline ? "button-outline" : ""
      }`}
      href={href}
    >
      <span>{children}</span>
      <img alt="" src={light || outline ? icons.arrowDark : icons.arrowLight} />
    </a>
  )
}

const themes = [
  {
    title: "Community",
    image: images.community,
    icon: icons.users,
    text: "Interdisciplinary in nature, big picture in thought, and ambitious in scope. For students who wish to innovate socially, create change and make a difference in their world.",
  },
  {
    title: "Innovation",
    image: images.innovation,
    icon: icons.lightbulb,
    text: "Learn innovation, entrepreneurship, and leadership in the thriving hubs of the San Francisco Bay Area and New England Boston Region.",
  },
  {
    title: "Environment",
    image: images.environment,
    icon: icons.leaf,
    text: "Providing students the rich and rewarding experience of doing field work that matters.",
  },
]

const pillars = [
  {
    title: "Safety",
    icon: icons.shield,
    text: "Safety and security are at the forefront of all SE decisions, from program location to design components and content providers. They are an integral part of our programs and operations.",
  },
  {
    title: "Network",
    icon: icons.users,
    text: "Join a thriving network of educators, students, and professionals. Stay connected through alumni events and keep up with the latest initiatives and programs.",
  },
  {
    title: "Professionalism",
    icon: icons.graduation,
    text: "Academically rigorous programs build the skills to be collaborative, communicative and competitive in an increasingly globalized world.",
  },
  {
    title: "Unique",
    icon: icons.diamond,
    text: "Meet and work with researchers, scientists and social entrepreneurs in their fields. Gain hands-on, real-life experience that is transferable to the future.",
  },
]

function LandingPage() {
  return (
    <main>
      <SiteHeader active="home" />

      <section className="hero">
        <img
          alt="A sea turtle swimming through clear ocean water"
          src={images.hero}
        />
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="eyebrow light-text">Scholastic Expeditions</p>
          <h1>Beyond the classroom.</h1>
          <p className="hero-description">
            Exceptional learning opportunities for students of all ages.
          </p>
          <div className="button-row">
            <ButtonLink light href="#youth-trips">
              Explore Youth Programs
            </ButtonLink>
            <ButtonLink light href="#adult-trips">
              Explore Adult Programs
            </ButtonLink>
          </div>
        </div>
        <p className="photo-caption">Active learning. Real-world experience.</p>
      </section>

      <section className="split-section mission" id="about">
        <img
          alt="Students and educators learning together on a rocky beach"
          className="feature-image"
          src={images.mission}
        />
        <div className="section-copy">
          <p className="eyebrow">At the forefront of education</p>
          <h2>Active learning. In the field.</h2>
          <p>
            Through our programs, students engage in active learning and hone
            skills in the field alongside distinguished professionals, dedicated
            educators, and like-minded peers.
          </p>
          <div className="button-row">
            <ButtonLink href="mailto:info@scholasticexpeditions.org">
              Join a Program
            </ButtonLink>
            <ButtonLink outline href="mailto:info@scholasticexpeditions.org">
              Lead a Program
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="themes section-pad" id="programs">
        <div className="section-heading">
          <p className="eyebrow">Explore programs</p>
          <h2>A world of ways to learn.</h2>
        </div>
        <div className="theme-grid">
          {themes.map((theme) => (
            <article className="theme-card" key={theme.title}>
              <img alt="" className="theme-photo" src={theme.image} />
              <span className="icon-box">
                <img alt="" src={theme.icon} />
              </span>
              <h3>{theme.title}</h3>
              <p>{theme.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="statement">
        <p className="eyebrow green-text">
          Education cultivated for the school of modern thought
        </p>
        <h2>
          Discover your passion, pique your curiosity, fuel your imagination,
          and engage critical thinking.
        </h2>
      </section>

      <section className="split-section marine">
        <img
          alt="A sea turtle swimming through clear coastal water"
          className="feature-image"
          src={images.marine}
        />
        <div className="section-copy">
          <p className="eyebrow">Endangered species</p>
          <h2>Protect wildlife. Learn through conservation.</h2>
          <p>
            Explore Costa Rica&apos;s extraordinary biodiversity while learning
            directly from conservationists working to protect endangered species
            and their habitats.
          </p>
          <ButtonLink href="https://scholasticexpeditions.org/discover/trip/6yw9rqeygf52qz2apn5sqkl6vyx2t7a">
            Explore the Expedition
          </ButtonLink>
        </div>
      </section>

      <section className="destinations section-pad">
        <div className="section-heading">
          <p className="eyebrow">Learning through experience</p>
          <h2>Explore in the field.</h2>
        </div>
        <div className="destination-grid">
          <article className="destination-card">
            <img
              alt="Travelers walking through a street in Cuba"
              src={images.community}
            />
            <div>
              <p className="eyebrow green-text">Community</p>
              <h3>Cuba</h3>
              <p>
                Interdisciplinary in nature, big picture in thought, and
                ambitious in scope. For students who wish to innovate socially,
                create change and make a difference in their world.
              </p>
            </div>
          </article>
          <article className="destination-card">
            <img
              alt="Kayakers in the Santa Barbara Channel Islands"
              src={images.channelIslands}
            />
            <div>
              <p className="eyebrow green-text">Marine science</p>
              <h3>Santa Barbara Channel Islands</h3>
              <p>
                Explore the Santa Barbara Channel Islands with us and discover
                the beauty of the region, sometimes referred to as the “American
                Galapagos”.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="alumni section-pad">
        <img
          alt="Rachel celebrating graduation with fellow alumni"
          src={images.alumni}
        />
        <div className="section-copy">
          <p className="eyebrow">Featured alumni</p>
          <h2>Meet Rachel.</h2>
          <strong>Costa Rica expedition</strong>
          <p>
            Meet Rachel, our most recent featured alumni. See for yourself how
            SE programs can impact your future in exciting and meaningful ways.
          </p>
          <ButtonLink
            outline
            href="https://www.youtube.com/watch?v=chZNDM0-fl8"
          >
            Hear from Rachel
          </ButtonLink>
        </div>
      </section>

      <section className="pillars section-pad">
        <div className="section-heading">
          <p className="eyebrow">Our approach</p>
          <h2>The foundations of every expedition.</h2>
        </div>
        <div className="pillar-grid">
          {pillars.map((pillar) => (
            <article key={pillar.title}>
              <span className="icon-box">
                <img alt="" src={pillar.icon} />
              </span>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="invitation">
        <div>
          <p className="eyebrow">Scholastic Expeditions</p>
          <h2>Beyond the classroom.</h2>
        </div>
        <div className="button-row">
          <ButtonLink href="mailto:info@scholasticexpeditions.org">
            Join a Program
          </ButtonLink>
          <ButtonLink outline href="mailto:info@scholasticexpeditions.org">
            Lead a Program
          </ButtonLink>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}

export default function App() {
  const getPageRoute = (hash: string) => {
    if (
      hash === "#about-page" ||
      hash === "#youth-trips" ||
      hash === "#adult-trips" ||
      hash === "#contact-page" ||
      hash === "#portal"
    ) {
      return hash
    }
    return "#home"
  }

  const [route, setRoute] = useState(getPageRoute(window.location.hash))

  useEffect(() => {
    const handleRouteChange = () => {
      const hash = window.location.hash
      if (
        hash === "#about-page" ||
        hash === "#youth-trips" ||
        hash === "#adult-trips" ||
        hash === "#contact-page" ||
        hash === "#portal" ||
        hash === "#home" ||
        hash === ""
      ) {
        setRoute(getPageRoute(hash))
        window.scrollTo(0, 0)
      }
    }

    window.addEventListener("hashchange", handleRouteChange)
    return () => window.removeEventListener("hashchange", handleRouteChange)
  }, [])

  if (route === "#about-page") return <AboutPage />
  if (route === "#youth-trips") return <YouthTrips />
  if (route === "#adult-trips") return <AdultTrips />
  if (route === "#contact-page") return <ContactPage />
  if (route === "#portal") return <PortalPage />
  return <LandingPage />
}
