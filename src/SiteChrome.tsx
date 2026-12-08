import { useState } from "react"

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`
const emailHref = "mailto:info@scholasticexpeditions.org"

export type ActivePage = "home" | "about" | "youth" | "adult" | "contact" | "portal"

function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <a
      className={`youth-brand ${footer ? "youth-brand-footer" : ""}`}
      href="#home"
    >
      <img alt="" src={asset("89cbf.png")} />
      <span>
        <strong>Scholastic</strong>
        <small>Expeditions</small>
      </span>
    </a>
  )
}

export function SiteHeader({ active }: { active: ActivePage }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  const links = [
    { label: "About", href: "#about-page", page: "about" },
    { label: "Youth Trips", href: "#youth-trips", page: "youth" },
    { label: "Adult Trips", href: "#adult-trips", page: "adult" },
    { label: "Portal Demo", href: "#portal", page: "portal" },
  ] as const

  return (
    <>
      <header className="youth-nav site-header">
        <Brand />
        <nav aria-label="Main navigation">
          {links.map((link) => (
            <a
              className={active === link.page ? "active" : undefined}
              href={link.href}
              key={link.page}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <a className="youth-contact-button" href={emailHref}>
          Contact Us
        </a>
        <button
          aria-controls="mobile-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className={`youth-menu ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen((current) => !current)}
          type="button"
        >
          <span />
          <span />
          <span />
        </button>
      </header>
      <nav
        aria-label="Mobile navigation"
        className={`site-mobile-menu ${menuOpen ? "open" : ""}`}
        id="mobile-navigation"
      >
        {links.map((link) => (
          <a
            className={active === link.page ? "active" : undefined}
            href={link.href}
            key={link.page}
            onClick={closeMenu}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </>
  )
}

export function SiteFooter() {
  return (
    <footer className="youth-footer site-footer">
      <div className="youth-footer-grid">
        <div className="youth-footer-about">
          <Brand footer />
          <p>
            Exceptional learning opportunities built around active learning,
            local knowledge, and meaningful travel.
          </p>
        </div>
        <div className="youth-footer-column">
          <h3>Explore</h3>
          <a href="#youth-trips">Explore Youth Programs</a>
          <a href="#adult-trips">Explore Adult Programs</a>
          <a href="#about-page">About Us</a>
          <a href="#contact-page">Contact Info</a>
          <a href="#portal">Portal Demo</a>
        </div>
        <div className="youth-footer-column">
          <h3>Contact Info</h3>
          <address>
            Scholastic Expeditions
            <br />
            5610 Scotts Valley Drive, Suite 313
            <br />
            Scotts Valley, CA 95066
            <br />
            <a href="tel:+18314401041">Phone: (831) 440-1041</a>
            <br />
            <a href={emailHref}>info@scholasticexpeditions.org</a>
          </address>
        </div>
      </div>
      <div className="youth-footer-bottom">
        <span>
          Copyright © 2026 Scholastic Expeditions. All rights reserved.
        </span>
        <span>Beyond the Classroom</span>
      </div>
    </footer>
  )
}
