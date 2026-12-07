import { SiteFooter, SiteHeader } from "./SiteChrome"

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`

const images = {
  hero: asset("real/expedition-forest.jpg"),
  costaRica: asset("real/galapagos-turtle.jpg"),
  caribbean: asset("real/beach-travelers.jpg"),
  epicCostaRica: asset("real/expedition-forest.jpg"),
  santaRosa: asset("real/field-learning.jpg"),
  catalina: asset("real/galapagos-sealion.jpg"),
  alumniInterview: asset("real/rachel-alumni-interview.avif"),
}

const icons = {
  shield: asset("24486.svg"),
  users: asset("323ae.svg"),
  star: asset("6bece.svg"),
  diamond: asset("eb378.svg"),
  play: asset("c775c.svg"),
}

type Program = {
  title: string
  theme: "Environment" | "Innovation" | "Community" | "Marine Science"
  duration: string
  grades: string
  departure: string
  image: string
  alt: string
  url: string
}

const programs: Program[] = [
  {
    title: "Costa Rica Endangered Species Expedition!",
    theme: "Environment",
    duration: "9 Days",
    grades: "Grades 9–12",
    departure: "July 2026",
    image: images.costaRica,
    alt: "Students observing nesting sea turtles on a Costa Rican beach at night",
    url: "https://scholasticexpeditions.org/discover/trip/6yw9rqeygf52qz2apn5sqkl6vyx2t7a",
  },
  {
    title: "Costa Rica Caribbean Adventure Trip!",
    theme: "Marine Science",
    duration: "11 Days",
    grades: "Grades 8–12",
    departure: "June 2026",
    image: images.caribbean,
    alt: "Young travelers exploring a tropical beach together",
    url: "https://scholasticexpeditions.org/discover/trip/6yw9rqeygfp2qz2apse3sx7unu8y35a",
  },
  {
    title: "The Epic Expedition Trip: Costa Rica",
    theme: "Environment",
    duration: "8 Days",
    grades: "Grades 9–12",
    departure: "April 2026",
    image: images.epicCostaRica,
    alt: "Students exploring a Costa Rican forest",
    url: "https://scholasticexpeditions.org/discover/trip/6yw9rqeybfrzqz2a6bjwf36h3bmepra",
  },
  {
    title: "Channel Islands Santa Rosa",
    theme: "Marine Science",
    duration: "7 Days",
    grades: "Grades 7–10",
    departure: "August 2026",
    image: images.santaRosa,
    alt: "Students conducting field research in a coastal landscape",
    url: "https://scholasticexpeditions.org/discover/trip/6yw9rqeys78zqz2afcy67l3d9a4fd3q",
  },
  {
    title: "Channel Islands Catalina",
    theme: "Marine Science",
    duration: "10 Days",
    grades: "Grades 8–12",
    departure: "July 2026",
    image: images.catalina,
    alt: "A sea lion swimming near the Channel Islands",
    url: "https://scholasticexpeditions.org/discover/trip/6yw9rqeys5h2qz2a4vqfasp4wl9w69a",
  },
]

const pillars = [
  {
    title: "Safety First",
    icon: icons.shield,
    text: "Strict risk assessments, continuous monitoring, and local support teams ensure optimal safety standards for all schools.",
  },
  {
    title: "Elite Network",
    icon: icons.users,
    text: "Direct access to global universities, prominent biologists, local service associations, and accredited academic educators.",
  },
  {
    title: "Professionalism",
    icon: icons.star,
    text: "Highly rigorous travel coursework designed to fit school credit standards and enhance student application profiles.",
  },
  {
    title: "Unique Access",
    icon: icons.diamond,
    text: "Gain entry to exclusive field reserves, wildlife hatcheries, and unique local community initiatives.",
  },
]

function ProgramCard({ program }: { program: Program }) {
  const themeClass = program.theme.toLowerCase().replace(" ", "-")

  return (
    <article className="youth-program-card">
      <img
        className="youth-program-image"
        src={program.image}
        alt={program.alt}
      />
      <div className="youth-program-body">
        <div className="youth-tags">
          <span className={`youth-theme youth-theme-${themeClass}`}>
            {program.theme}
          </span>
          <span className="youth-duration">{program.duration}</span>
        </div>
        <h3>{program.title}</h3>
        <div className="youth-program-specs">
          <div>
            <span>Ages/Grades</span>
            <strong>{program.grades}</strong>
          </div>
          <div>
            <span>Next Departure</span>
            <strong>{program.departure}</strong>
          </div>
        </div>
      </div>
      <div className="youth-card-actions">
        <a className="youth-primary-action" href={program.url}>
          See Itinerary <span aria-hidden="true">→</span>
        </a>
        <a
          className="youth-secondary-action"
          href="mailto:info@scholasticexpeditions.org"
        >
          Inquire
        </a>
      </div>
    </article>
  )
}

export default function YouthTrips() {
  return (
    <main className="youth-page">
      <SiteHeader active="youth" />

      <section className="youth-hero">
        <img
          alt="Students and educators walking together through a tropical forest"
          src={images.hero}
        />
        <div className="youth-hero-overlay" />
        <div className="youth-hero-content">
          <p className="youth-kicker">Expedition Registry</p>
          <h1>Step Out Of The Classroom. Step Into The World.</h1>
          <p>
            Transformative outdoor educational travel experiences tailored for
            middle school and high school groups. Led by expert field scientists
            and cultural mentors.
          </p>
        </div>
      </section>

      <section className="youth-programs" id="programs">
        <div className="youth-section-row">
          <div>
            <h2>5 Active Programs</h2>
            <p>Found matched programs for youth academic group travel</p>
          </div>
          <label>
            <span>Sort by:</span>
            <select defaultValue="Popularity" aria-label="Sort programs">
              <option>Popularity</option>
              <option>Departure date</option>
              <option>Duration</option>
            </select>
          </label>
        </div>
        <div className="youth-program-grid">
          {programs.map((program) => (
            <ProgramCard key={program.title} program={program} />
          ))}
        </div>
      </section>

      <section className="youth-trust">
        <div className="youth-centered-heading">
          <p className="youth-kicker">The Scholastic Standard</p>
          <h2>Educating With Absolute Trust & Integrity</h2>
          <p>
            We combine rigorous academic curriculum with industry-leading safety
            operations to provide absolute peace of mind.
          </p>
        </div>
        <div className="youth-pillar-grid">
          {pillars.map((pillar) => (
            <article key={pillar.title}>
              <span className="youth-icon-box">
                <img alt="" src={pillar.icon} />
              </span>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="youth-alumni">
        <div className="youth-section-heading">
          <p className="youth-kicker">Alumni Voices</p>
          <h2>Curiosity Is Our Compass</h2>
          <p>
            These trips are not just destinations. They are a way to learn
            through experience, build curiosity, and return home seeing the
            world differently.
          </p>
        </div>
        <div className="youth-reflection-grid">
          {[1, 2, 3].map((item) => (
            <article key={item}>
              <p className="youth-reflection-label">Alumni Story Placeholder</p>
              <blockquote>“Alumni quote to be added.”</blockquote>
              <strong>Alumni name</strong>
              <span>Program attended</span>
            </article>
          ))}
        </div>
        <article className="youth-video-card">
          <div className="youth-video-preview">
            <img
              alt="Rachel celebrating graduation with fellow alumni"
              src={images.alumniInterview}
            />
            <span className="youth-video-label">Video Interview</span>
            <a
              className="youth-video-play"
              href="https://www.youtube.com/watch?v=chZNDM0-fl8"
              aria-label="Play Rachel's alumni video"
            >
              <img alt="" src={icons.play} />
            </a>
          </div>
          <div>
            <h3>Hear From Alumni About The Return</h3>
            <p>
              Watch a short video interview with recent alumni to understand how
              these trips shape curiosity, confidence, and a sense of purpose.
            </p>
            <a href="https://www.youtube.com/watch?v=chZNDM0-fl8">
              Watch Rachel&apos;s alumni video interview →
            </a>
          </div>
        </article>
      </section>

      <section className="youth-cta" id="request-info">
        <div>
          <p className="youth-kicker">Custom Group Expeditions</p>
          <h2>Are You A Teacher Or Educator Ready To Plan?</h2>
          <p>
            We design customized curriculum itineraries to match your
            school&apos;s target learning objectives. Connect directly with our
            expedition specialists to begin crafting a proposal.
          </p>
        </div>
        <div className="youth-cta-panel">
          <h3>Request More Information</h3>
          <a href="mailto:info@scholasticexpeditions.org">
            Request More Information <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
