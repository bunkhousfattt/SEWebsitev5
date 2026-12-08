import { SiteFooter, SiteHeader } from "./SiteChrome"

export default function ContactPage() {
  return (
    <main className="youth-page contact-page">
      <SiteHeader active="contact" />
      <section className="contact-info">
        <p className="youth-kicker">Contact Scholastic Expeditions</p>
        <h1>Contact Info</h1>
        <address>
          <strong>Scholastic Expeditions</strong>
          <span>5610 Scotts Valley Drive, Suite 313</span>
          <span>Scotts Valley, CA 95066</span>
          <a href="tel:+18314401041">(831) 440-1041</a>
          <a href="mailto:info@scholasticexpeditions.org">
            info@scholasticexpeditions.org
          </a>
        </address>
      </section>
      <SiteFooter />
    </main>
  )
}
