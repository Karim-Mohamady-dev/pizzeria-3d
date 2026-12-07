import { useState } from 'react'
import { ArrowDown, ArrowRight, MapPin, Phone, Clock } from '@phosphor-icons/react'
import { detectLang, dicts, storeLang, type Lang } from './i18n'
import { CookieBanner, LangToggle, LegalDialog, Reveal, SiteForm, useDirLang } from './lib/ui'

const SLUG = 'pizzeria-3d'
const BRAND = 'FORNO 33'
const VARIANT = 'a'

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const [menu, setMenu] = useState(false)
  const [legal, setLegal] = useState<'privacy' | 'terms' | null>(null)
  useDirLang(lang)
  const t = dicts[lang]

  const toggleLang = () => {
    const next: Lang = lang === 'en' ? 'ar' : 'en'
    setLang(next)
    storeLang(next)
  }

  const anchors = ['#menu', '#story', '#visit']

  return (
    <div className="e2">
      <a className="skip" href="#top">
        {t.nav.skip}
      </a>

      <header className={`e2-nav ${menu ? 'is-open' : ''}`}>
        <div className="e2-nav-inner wrap">
          <a className="e2-brand" href="#top">
            {BRAND}
          </a>
          <nav className="e2-links" aria-label={BRAND}>
            {t.nav.links.map((label, index) => (
              <a key={label} href={anchors[index]}>
                {label}
              </a>
            ))}
          </nav>
          <div className="e2-nav-actions">
            <LangToggle lang={lang} label={t.nav.lang} onToggle={toggleLang} />
            <a className="e2-nav-cta" href="#reserve">
              {t.nav.cta}
            </a>
            <button
              type="button"
              className="e2-burger"
              aria-label={menu ? t.nav.close : t.nav.menu}
              onClick={() => setMenu(!menu)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        {menu ? (
          <div className="e2-mobile">
            {t.nav.links.map((label, index) => (
              <a key={label} href={anchors[index]} onClick={() => setMenu(false)}>
                {label}
              </a>
            ))}
            <a href="#reserve" onClick={() => setMenu(false)}>
              {t.nav.cta}
            </a>
          </div>
        ) : null}
      </header>

      <main id="top">
        <section className={`e2-hero e2-hero-${VARIANT}`}>
          <img className="e2-hero-img" src="/photos/hero.jpg" alt={t.hero.photoAlt} />
          <div className="e2-hero-veil" aria-hidden="true" />
          <div className="wrap e2-hero-inner">
            <p className="e2-kicker">{t.hero.kicker}</p>
            <h1 className="e2-title">{t.hero.title}</h1>
            <p className="e2-hero-sub">{t.hero.subtitle}</p>
            <div className="e2-hero-foot">
              <div className="e2-meta">
                {t.hero.meta.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
              <a className="e2-scroll" href="#menu">
                {t.hero.cta} <ArrowDown size={14} weight="bold" />
              </a>
            </div>
          </div>
        </section>

        <div className="e2-marquee" aria-hidden="true">
          <div className="e2-marquee-track">
            {t.marquee.items.concat(t.marquee.items).map((item, index) => (
              <span key={index}>
                {item}
                <i>✦</i>
              </span>
            ))}
          </div>
        </div>

        <section id="menu" className="e2-menu">
          <div className="wrap">
            <Reveal className="e2-menu-head">
              <span className="eyebrow">{t.menu.eyebrow}</span>
              <h2 className="e2-h2">{t.menu.title}</h2>
              <p className="e2-lede">{t.menu.intro}</p>
            </Reveal>
            <div className="e2-menu-cols">
              {t.menu.items.map((item, index) => (
                <Reveal key={item.name} delay={index * 30} className="e2-dish">
                  <div className="e2-dish-line">
                    <h3>{item.name}</h3>
                    <span className="e2-dots" aria-hidden="true" />
                    <span className="e2-price">{item.price}</span>
                  </div>
                  <p className="e2-dish-desc">{item.desc}</p>
                </Reveal>
              ))}
            </div>
            <p className="e2-menu-note">{t.menu.note}</p>
          </div>
        </section>

        <section id="story" className="e2-story">
          <div className="wrap e2-story-inner">
            <Reveal className="e2-story-photo">
              <img src="/photos/story.jpg" alt={t.story.photoAlt} loading="lazy" />
              <p className="e2-cap">{t.story.caption}</p>
            </Reveal>
            <Reveal delay={70} className="e2-story-copy">
              <span className="eyebrow">{t.story.eyebrow}</span>
              <h2 className="e2-h2">{t.story.title}</h2>
              <p className="e2-lede">{t.story.body}</p>
              <p className="e2-lede">{t.story.body2}</p>
              <div className="e2-sign">
                <span className="e2-sign-name">{t.story.signature}</span>
                <span className="e2-sign-role">{t.story.role}</span>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="e2-gallery">
          <div className="wrap e2-gallery-head">
            <Reveal>
              <span className="eyebrow">{t.gallery.eyebrow}</span>
              <h2 className="e2-h2">{t.gallery.title}</h2>
            </Reveal>
          </div>
          <div className="e2-gallery-grid">
            {t.gallery.items.map((item, index) => (
              <Reveal key={item.caption} delay={index * 50} className="e2-shot">
                <img src={`/photos/g${index + 1}.jpg`} alt={item.caption} loading="lazy" />
                <p className="e2-cap">{item.caption}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="visit" className="e2-visit">
          <div className="wrap e2-visit-inner">
            <Reveal className="e2-visit-block">
              <span className="eyebrow">{t.visit.eyebrow}</span>
              <h2 className="e2-h2">{t.visit.title}</h2>
            </Reveal>
            <Reveal delay={50} className="e2-visit-col">
              <h3>
                <MapPin size={15} weight="bold" /> {t.visit.addressLabel}
              </h3>
              <p>{t.visit.address}</p>
            </Reveal>
            <Reveal delay={90} className="e2-visit-col">
              <h3>
                <Clock size={15} weight="bold" /> {t.visit.hoursLabel}
              </h3>
              {t.visit.hours.map((row) => (
                <p key={row.day} className="e2-hours-row">
                  <span>{row.day}</span>
                  <span>{row.time}</span>
                </p>
              ))}
            </Reveal>
            <Reveal delay={130} className="e2-visit-col">
              <h3>
                <Phone size={15} weight="bold" /> {t.visit.phoneLabel}
              </h3>
              <p className="e2-ltr">{t.visit.phone}</p>
              <p className="e2-cap">{t.visit.note}</p>
            </Reveal>
          </div>
        </section>

        <section id="reserve" className="e2-reserve">
          <div className="wrap e2-reserve-inner">
            <Reveal className="e2-reserve-copy">
              <span className="eyebrow">{t.reserve.eyebrow}</span>
              <h2 className="e2-h2">{t.reserve.title}</h2>
              <p className="e2-lede">{t.reserve.body}</p>
              <p className="e2-cap">{t.reserve.note}</p>
            </Reveal>
            <Reveal delay={70} className="e2-reserve-form">
              <SiteForm labels={t.form} layout="stacked" />
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="e2-footer">
        <div className="wrap e2-footer-top">
          <p className="e2-wordmark">{BRAND}</p>
          <div className="e2-footer-cols">
            <p className="e2-footer-blurb">{t.footer.blurb}</p>
            <div className="e2-footer-links">
              {t.footer.links.map((link) => (
                <a key={link} href="#top">
                  {link}
                </a>
              ))}
              <a href="#reserve" className="e2-footer-cta">
                {t.nav.cta} <ArrowRight size={12} weight="bold" />
              </a>
            </div>
          </div>
        </div>
        <div className="wrap e2-footer-base">
          <p className="e2-cap">{t.footer.copyright}</p>
          <div className="e2-legal">
            <button type="button" className="link-btn" onClick={() => setLegal('privacy')}>
              {t.footer.privacy}
            </button>
            <button type="button" className="link-btn" onClick={() => setLegal('terms')}>
              {t.footer.terms}
            </button>
          </div>
        </div>
      </footer>

      <CookieBanner
        slug={SLUG}
        text={t.footer.cookieText}
        accept={t.footer.cookieAccept}
        decline={t.footer.cookieDecline}
        privacyLabel={t.footer.privacy}
        onPrivacy={() => setLegal('privacy')}
      />
      <LegalDialog
        open={legal !== null}
        title={legal === 'terms' ? t.footer.terms : t.footer.privacy}
        body={legal === 'terms' ? t.footer.termsBody : t.footer.privacyBody}
        closeLabel={t.footer.legalClose}
        onClose={() => setLegal(null)}
      />
    </div>
  )
}
