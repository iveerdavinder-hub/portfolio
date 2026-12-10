import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'
import { HlsVideo } from '../components/HlsVideo'
import { LoadingScreen } from '../components/LoadingScreen'

gsap.registerPlugin(ScrollTrigger)

const NAV_ITEMS = [
  { label: 'Home', href: '#top', id: 'top' },
  { label: 'Team', href: '#team', id: 'team' },
  { label: 'Technologies', href: '#technologies', id: 'technologies' },
  { label: 'Services', href: '#services', id: 'services' },
  { label: 'About', href: '#about', id: 'about' },
]

const ROLES = ['Creative', 'Fullstack', 'Growth', 'Performance']

const TEAM = [
  {
    name: 'Prince',
    photo: '/team/prince.jpg',
    badge: 'TEAM LEADER',
    isLeader: true,
    skills: ['UI/UX Designing', 'Web Designing', 'Meta Ads Manager', 'E-commerce Handler'],
  },
  {
    name: 'Guri',
    photo: '/team/guri.jpg',
    badge: 'CREATIVE & ADS',
    isLeader: false,
    skills: ['Video Editing', 'Meta Ads Management'],
  },
  {
    name: 'Raman',
    photo: '/team/raman.jpg',
    badge: 'SEO & WEB OPS',
    isLeader: false,
    skills: ['SEO', 'Website Management'],
  },
]

const BENTO_WORKS = [
  {
    title: 'Web Designing',
    tag: '01 / UI/UX & STORES',
    span: 'md:col-span-7',
    aspect: 'aspect-[16/10]',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120544_94be5de4-0f4f-494c-bb78-c532290040a6.png&w=1920&q=85',
  },
  {
    title: 'Meta Ads',
    tag: '02 / 4.82× ROAS',
    span: 'md:col-span-5',
    aspect: 'aspect-[4/3] md:aspect-auto',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120601_5c6e4705-b992-4227-9dff-9b000351c283.png&w=1920&q=85',
  },
  {
    title: 'Video Editing',
    tag: '03 / REELS & MOTION',
    span: 'md:col-span-5',
    aspect: 'aspect-[4/3] md:aspect-auto',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120619_7bc65416-a3d7-4e8c-9929-743f233378fe.png&w=1920&q=85',
  },
  {
    title: 'Dropshipping',
    tag: '04 / E-COMMERCE SCALING',
    span: 'md:col-span-7',
    aspect: 'aspect-[16/10]',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120627_b40a97b0-c5fa-408c-a77e-dc8fa44f8584.png&w=1920&q=85',
  },
]

const JOURNAL_SERVICES = [
  {
    title: 'UI/UX Designing & Web Systems',
    meta: '4 min read · Prince',
    date: 'Q2 2026',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120635_515cde41-2dc6-48ce-a236-088a5bc74ca8.png&w=1920&q=85',
  },
  {
    title: 'Meta Ads Creative Testing Framework',
    meta: '6 min read · Prince & Guri',
    date: 'Q2 2026',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120645_5a1170c6-145b-477b-abd2-f8620acccd8d.png&w=1920&q=85',
  },
  {
    title: 'Short-Form Video Editing & Retention',
    meta: '5 min read · Guri',
    date: 'Q1 2026',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120544_94be5de4-0f4f-494c-bb78-c532290040a6.png&w=1920&q=85',
  },
  {
    title: 'SEO, Page Handling & Website Ops',
    meta: '3 min read · Raman',
    date: 'Q1 2026',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120601_5c6e4705-b992-4227-9dff-9b000351c283.png&w=1920&q=85',
  },
]

const EXPLORATIONS = [
  {
    title: 'UI/UX Architecture',
    rot: '-4deg',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120544_94be5de4-0f4f-494c-bb78-c532290040a6.png&w=1920&q=85',
  },
  {
    title: 'Meta Ads Visuals',
    rot: '3deg',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120601_5c6e4705-b992-4227-9dff-9b000351c283.png&w=1920&q=85',
  },
  {
    title: 'Motion & Reels',
    rot: '5deg',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120619_7bc65416-a3d7-4e8c-9929-743f233378fe.png&w=1920&q=85',
  },
  {
    title: 'Storefront Systems',
    rot: '-3deg',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120627_b40a97b0-c5fa-408c-a77e-dc8fa44f8584.png&w=1920&q=85',
  },
  {
    title: 'Search & Growth',
    rot: '-5deg',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120635_515cde41-2dc6-48ce-a236-088a5bc74ca8.png&w=1920&q=85',
  },
  {
    title: 'Page Handling',
    rot: '4deg',
    img: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260725_120645_5a1170c6-145b-477b-abd2-f8620acccd8d.png&w=1920&q=85',
  },
]

const TECHNOLOGIES = ['Figma', 'Framer', 'Webflow', 'React', 'Adobe', 'Notion']

const STATS = [
  { value: '5+', label: 'Years Experience' },
  { value: '95+', label: 'Projects Done' },
  { value: '200%', label: 'Satisfied Clients' },
]

export default function Index() {
  const [isLoading, setIsLoading] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [activeNav, setActiveNav] = useState('top')
  const [roleIndex, setRoleIndex] = useState(0)
  const [lightbox, setLightbox] = useState<(typeof EXPLORATIONS)[number] | null>(null)

  const heroRef = useRef<HTMLElement>(null)
  const explorationsRef = useRef<HTMLElement>(null)
  const pinnedCenterRef = useRef<HTMLDivElement>(null)
  const colLeftRef = useRef<HTMLDivElement>(null)
  const colRightRef = useRef<HTMLDivElement>(null)
  const marqueeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length)
    }, 2000)
    return () => clearInterval(id)
  }, [])

  /* GSAP Hero entrance + ScrollTrigger parallax + Footer marquee */
  useEffect(() => {
    if (isLoading) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.fromTo(
        '.name-reveal',
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1.2, delay: 0.1 }
      ).fromTo(
        '.blur-in',
        { opacity: 0, filter: 'blur(10px)', y: 20 },
        { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1, stagger: 0.1 },
        0.3
      )

      if (explorationsRef.current && pinnedCenterRef.current) {
        ScrollTrigger.create({
          trigger: explorationsRef.current,
          start: 'top top',
          end: 'bottom bottom',
          pin: pinnedCenterRef.current,
          pinSpacing: false,
        })
      }

      if (explorationsRef.current && colLeftRef.current && colRightRef.current) {
        gsap.fromTo(
          colLeftRef.current,
          { y: 120 },
          {
            y: -180,
            ease: 'none',
            scrollTrigger: {
              trigger: explorationsRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        )
        gsap.fromTo(
          colRightRef.current,
          { y: 220 },
          {
            y: -260,
            ease: 'none',
            scrollTrigger: {
              trigger: explorationsRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        )
      }

      if (marqueeRef.current) {
        gsap.to(marqueeRef.current, {
          xPercent: -50,
          duration: 40,
          ease: 'none',
          repeat: -1,
        })
      }
    })

    return () => ctx.revert()
  }, [isLoading])

  const leftExplorations = EXPLORATIONS.filter((_, i) => i % 2 === 0)
  const rightExplorations = EXPLORATIONS.filter((_, i) => i % 2 === 1)

  return (
    <div className="min-h-screen bg-bg text-text-primary">
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}

      {/* Floating Pill Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 md:pt-6 px-3 sm:px-4 pointer-events-none">
        <div
          className={`pointer-events-auto inline-flex items-center max-w-full rounded-full backdrop-blur-md border border-white/10 bg-surface px-1.5 sm:px-2 py-1.5 sm:py-2 transition-shadow duration-300 ${
            scrolled ? 'shadow-md shadow-black/10' : ''
          }`}
        >
          <a
            href="#top"
            onClick={() => setActiveNav('top')}
            className="group relative w-8 h-8 sm:w-9 sm:h-9 rounded-full p-[2px] accent-gradient transition-transform duration-300 hover:scale-110 flex items-center justify-center shrink-0"
            aria-label="AI KE JUGAADU Home"
          >
            <span className="w-full h-full rounded-full bg-bg flex items-center justify-center font-display italic text-[11px] sm:text-[13px] text-text-primary">
              AKJ
            </span>
          </a>

          <div className="hidden sm:block w-px h-5 bg-stroke mx-1" />

          <nav className="flex items-center gap-0.5 sm:gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.id
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveNav(item.id)}
                  className={`text-[11px] sm:text-sm rounded-full px-2 sm:px-4 py-1.5 sm:py-2 whitespace-nowrap transition-colors ${
                    item.id === 'technologies' ? 'hidden sm:inline-block' : ''
                  } ${
                    active
                      ? 'text-text-primary bg-stroke/50'
                      : 'text-muted hover:text-text-primary hover:bg-stroke/50'
                  }`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="hidden sm:block w-px h-5 bg-stroke mx-1" />

          <a
            href="#contact"
            className="group relative inline-flex items-center text-[11px] sm:text-sm rounded-full ml-1 shrink-0"
          >
            <span
              className="absolute rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-gradient-shift"
              style={{ inset: '-2px' }}
              aria-hidden="true"
            />
            <span className="relative z-10 bg-surface rounded-full backdrop-blur-md px-2.5 sm:px-4 py-1.5 sm:py-2 text-text-primary inline-flex items-center gap-1 whitespace-nowrap">
              Say hi <span aria-hidden="true">↗</span>
            </span>
          </a>
        </div>
      </header>

      <main>
        {/* SECTION 2: HERO */}
        <section
          id="top"
          ref={heroRef}
          className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden"
        >
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <HlsVideo className="absolute top-1/2 left-1/2 min-w-full min-h-full object-cover -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute inset-0 bg-black/20" />
            <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-bg to-transparent" />
          </div>

          <div className="relative z-10 flex flex-col items-center max-w-4xl mx-auto">
            <span className="blur-in text-xs text-muted uppercase tracking-[0.3em] mb-8">
              COLLECTION &apos;26
            </span>

            <h1 className="name-reveal text-6xl md:text-8xl lg:text-9xl font-display italic leading-[0.9] tracking-tight text-text-primary mb-6">
              AI KE JUGAADU
            </h1>

            <p className="blur-in text-lg md:text-2xl text-muted mb-5">
              A{' '}
              <span
                key={roleIndex}
                className="font-display italic text-text-primary animate-role-fade-in inline-block"
              >
                {ROLES[roleIndex]}
              </span>{' '}
              digital agency.
            </p>

            <p className="blur-in text-sm md:text-base text-muted max-w-md mb-12 leading-relaxed">
              Designing seamless digital interactions, high-ROAS Meta ads, and scalable e-commerce systems by focusing on the nuances which bring brands to life.
            </p>

            <div className="blur-in inline-flex flex-wrap items-center justify-center gap-4">
              <a
                href="#services"
                className="group relative inline-flex items-center justify-center rounded-full text-sm px-7 py-3.5 bg-text-primary text-bg hover:bg-bg hover:text-text-primary hover:scale-105 transition-all duration-300"
              >
                <span
                  className="absolute rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"
                  style={{ inset: '-2px' }}
                  aria-hidden="true"
                />
                <span>See Works</span>
              </a>

              <a
                href="#contact"
                className="group relative inline-flex items-center justify-center rounded-full text-sm px-7 py-3.5 border-2 border-stroke bg-bg text-text-primary hover:border-transparent hover:scale-105 transition-all duration-300"
              >
                <span
                  className="absolute rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"
                  style={{ inset: '-2px' }}
                  aria-hidden="true"
                />
                <span>Reach out...</span>
              </a>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3">
            <span className="text-xs text-muted uppercase tracking-[0.2em]">SCROLL</span>
            <div className="relative w-px h-10 bg-stroke overflow-hidden">
              <div className="w-full h-1/2 accent-gradient animate-scroll-down" />
            </div>
          </div>
        </section>

        {/* SECTION 3: TEAM (Prince first as leader, Guri, Raman) */}
        <section id="team" className="scroll-mt-24 bg-bg py-16 md:py-24">
          <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-8 h-px bg-stroke" />
                  <span className="text-xs text-muted uppercase tracking-[0.3em]">Leadership</span>
                </div>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight">
                  Meet the <span className="font-display italic">team</span>
                </h2>
                <p className="mt-3 text-sm md:text-base text-muted max-w-md">
                  Three specialists driving UI/UX designing, Meta ads, video editing, SEO, and e-commerce growth.
                </p>
              </div>
              <span className="text-xs text-muted uppercase tracking-[0.2em]">
                3 Specialists · 1 Agency
              </span>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TEAM.map((member, idx) => (
                <motion.div
                  key={member.name}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.7, delay: idx * 0.1 }}
                  className="group relative rounded-3xl p-[1px] bg-stroke hover:bg-transparent transition-colors"
                >
                  <div
                    className={`absolute inset-0 rounded-3xl accent-gradient transition-opacity duration-300 ${
                      member.isLeader ? 'opacity-60 group-hover:opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="relative bg-surface rounded-3xl overflow-hidden h-full flex flex-col justify-between">
                    <div className="relative aspect-square bg-bg overflow-hidden">
                      <img
                        src={member.photo}
                        alt={`${member.name} — ${member.badge}`}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent pointer-events-none" />
                      <span
                        className={`absolute top-4 right-4 text-[10px] uppercase tracking-[0.2em] px-3 py-1 rounded-full backdrop-blur-md border ${
                          member.isLeader
                            ? 'bg-bg/80 text-text-primary border-white/25'
                            : 'bg-black/60 text-muted border-white/10'
                        }`}
                      >
                        {member.badge}
                      </span>
                    </div>

                    <div className="p-6 pt-2 flex-1 flex flex-col justify-between">
                      <h3 className="text-3xl font-display italic text-text-primary">
                        {member.name}
                      </h3>
                      <ul className="mt-4 pt-4 border-t border-stroke space-y-2">
                        {member.skills.map((skill) => (
                          <li key={skill} className="flex items-center gap-2.5 text-sm text-text-primary/85">
                            <span className="w-1.5 h-1.5 rounded-full accent-gradient shrink-0" />
                            <span>{skill}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: TECHNOLOGIES & EXPLORATIONS (Parallax Gallery) */}
        <section
          id="technologies"
          ref={explorationsRef}
          className="relative min-h-[300vh] bg-bg overflow-hidden"
        >
          {/* Layer 1: Pinned Center */}
          <div
            ref={pinnedCenterRef}
            className="h-screen flex flex-col items-center justify-center text-center px-6 relative z-10 pointer-events-none"
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-stroke" />
              <span className="text-xs text-muted uppercase tracking-[0.3em]">Technologies &amp; Explorations</span>
              <span className="w-8 h-px bg-stroke" />
            </div>
            <h2 className="text-5xl md:text-7xl font-normal tracking-tight">
              Visual <span className="font-display italic">playground</span>
            </h2>
            <p className="mt-4 text-sm md:text-base text-muted max-w-md">
              Built with modern design and engineering stacks to ship fast, responsive, conversion-ready experiences.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
              {TECHNOLOGIES.map((tech) => (
                <span
                  key={tech}
                  className="px-4 py-2 rounded-full bg-surface/90 backdrop-blur-md border border-stroke text-xs uppercase tracking-[0.2em] text-muted hover:text-text-primary transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Layer 2: Parallax Columns */}
          <div className="absolute inset-0 z-20 pointer-events-none flex justify-center pt-[45vh]">
            <div className="w-full max-w-[1400px] px-6 md:px-12 grid grid-cols-2 gap-12 md:gap-40">
              <div ref={colLeftRef} className="flex flex-col gap-32 md:gap-48">
                {leftExplorations.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setLightbox(item)}
                    style={{ transform: `rotate(${item.rot})` }}
                    className="pointer-events-auto group relative aspect-square max-w-[320px] w-full rounded-3xl overflow-hidden bg-surface border border-stroke shadow-2xl text-left"
                  >
                    <img
                      src={item.img}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                      <span className="font-display italic text-xl text-white">{item.title}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div ref={colRightRef} className="flex flex-col gap-32 md:gap-48 items-end pt-24">
                {rightExplorations.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setLightbox(item)}
                    style={{ transform: `rotate(${item.rot})` }}
                    className="pointer-events-auto group relative aspect-square max-w-[320px] w-full rounded-3xl overflow-hidden bg-surface border border-stroke shadow-2xl text-left"
                  >
                    <img
                      src={item.img}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                      <span className="font-display italic text-xl text-white">{item.title}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: SELECTED WORKS & SERVICES (Bento Grid + Horizontal Pills) */}
        <section id="services" className="scroll-mt-24 bg-bg py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
              className="flex items-end justify-between gap-6 mb-10"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-8 h-px bg-stroke" />
                  <span className="text-xs text-muted uppercase tracking-[0.3em]">Selected Work &amp; Services</span>
                </div>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight">
                  Featured <span className="font-display italic">projects</span>
                </h2>
                <p className="mt-3 text-sm md:text-base text-muted max-w-md">
                  A selection of web designing, Meta ads, video editing, and dropshipping builds from concept to launch.
                </p>
              </div>

              <a
                href="#contact"
                className="hidden md:inline-flex group relative rounded-full p-[1.5px] bg-stroke hover:bg-transparent transition-colors"
              >
                <span className="absolute inset-0 rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity animate-gradient-shift" />
                <span className="relative z-10 bg-bg rounded-full px-5 py-2.5 text-sm inline-flex items-center gap-2">
                  View all work <ArrowRight className="w-4 h-4" />
                </span>
              </a>
            </motion.div>

            {/* Bento Grid (7 / 5 / 5 / 7) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6">
              {BENTO_WORKS.map((card) => (
                <a
                  key={card.title}
                  href="#contact"
                  className={`group relative bg-surface border border-stroke rounded-3xl overflow-hidden ${card.span} ${card.aspect} min-h-[280px]`}
                >
                  <img
                    src={card.img}
                    alt={card.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {/* Halftone 4x4px overlay */}
                  <div
                    className="absolute inset-0 opacity-20 mix-blend-multiply pointer-events-none"
                    style={{
                      backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
                      backgroundSize: '4px 4px',
                    }}
                  />
                  <div className="absolute bottom-5 left-6 z-10 pointer-events-none">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-white/75 block">
                      {card.tag}
                    </span>
                    <h3 className="text-2xl font-display italic text-white">{card.title}</h3>
                  </div>

                  {/* Hover backdrop & white pill */}
                  <div className="absolute inset-0 bg-bg/70 backdrop-blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-6">
                    <div className="relative rounded-full p-[2px] accent-gradient animate-gradient-shift">
                      <div className="bg-white text-black rounded-full px-6 py-2.5 text-sm font-medium">
                        View — <span className="font-display italic text-base">{card.title}</span>
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {/* Journal / Service Breakdown */}
            <div className="pt-16 md:pt-24">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
                className="flex items-end justify-between gap-6 mb-10"
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-8 h-px bg-stroke" />
                    <span className="text-xs text-muted uppercase tracking-[0.3em]">Capabilities</span>
                  </div>
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight">
                    Recent <span className="font-display italic">thoughts</span>
                  </h2>
                  <p className="mt-3 text-sm md:text-base text-muted max-w-md">
                    Playbooks across UI/UX designing, page handling, Meta ads, and SEO growth.
                  </p>
                </div>
              </motion.div>

              <div className="space-y-4">
                {JOURNAL_SERVICES.map((entry) => (
                  <a
                    key={entry.title}
                    href="#contact"
                    className="flex items-center gap-6 p-4 rounded-[40px] sm:rounded-full bg-surface/30 hover:bg-surface border border-stroke transition-colors"
                  >
                    <img
                      src={entry.img}
                      alt={entry.title}
                      loading="lazy"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-medium text-text-primary truncate">
                        {entry.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted mt-1">{entry.meta}</p>
                    </div>
                    <span className="hidden sm:inline-block text-xs text-muted uppercase tracking-[0.2em] pr-4 shrink-0">
                      {entry.date}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: STATS & ABOUT */}
        <section id="about" className="scroll-mt-24 bg-bg py-16 md:py-24 border-t border-stroke">
          <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
              className="mb-14"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-px bg-stroke" />
                <span className="text-xs text-muted uppercase tracking-[0.3em]">About AI KE JUGAADU</span>
              </div>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight max-w-3xl">
                Crafting products <span className="font-display italic">people love</span>
              </h2>
              <p className="mt-4 text-sm md:text-base text-muted max-w-2xl leading-relaxed">
                Led by Prince alongside Guri and Raman, AI KE JUGAADU combines UI/UX designing, web designing, Meta ads management, video editing, dropshipping, and SEO page handling into one agile growth studio.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-stroke">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <div className="text-5xl md:text-7xl font-display italic text-text-primary">
                    {stat.value}
                  </div>
                  <div className="mt-2 text-xs text-muted uppercase tracking-[0.25em]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 7: CONTACT / FOOTER */}
        <footer id="contact" className="scroll-mt-24 relative bg-bg pt-16 md:pt-20 pb-8 md:pb-12 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <HlsVideo className="absolute top-1/2 left-1/2 min-w-full min-h-full object-cover -translate-x-1/2 -translate-y-1/2 scale-y-[-1]" />
            <div className="absolute inset-0 bg-black/60" />
          </div>

          <div className="relative z-10">
            {/* GSAP Marquee */}
            <div className="overflow-hidden py-8 border-y border-white/10">
              <div ref={marqueeRef} className="flex w-max whitespace-nowrap">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="text-5xl md:text-7xl font-display italic text-text-primary/90 pr-8"
                  >
                    BUILDING THE FUTURE •
                  </span>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16 py-20 text-center">
              <p className="text-xs text-muted uppercase tracking-[0.3em] mb-5">
                Start a conversation
              </p>
              <a
                href="mailto:hello@aikejugaadu.com"
                className="group relative inline-flex items-center justify-center rounded-full p-[2px] bg-stroke hover:bg-transparent transition-colors"
              >
                <span className="absolute inset-0 rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity animate-gradient-shift" />
                <span className="relative z-10 bg-bg rounded-full px-8 py-4 text-base md:text-lg text-text-primary inline-flex items-center gap-3">
                  hello@aikejugaadu.com <ArrowRight className="w-4 h-4" />
                </span>
              </a>
            </div>

            {/* Footer Bar */}
            <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
              <div className="flex flex-wrap items-center justify-center gap-6">
                <a href="https://instagram.com/aikejugaadu" target="_blank" rel="noreferrer" className="hover:text-text-primary transition-colors">
                  IG @aikejugaadu
                </a>
                <a href="https://youtube.com/@aikejugaadu" target="_blank" rel="noreferrer" className="hover:text-text-primary transition-colors">
                  YT @aikejugaadu
                </a>
                <a href="https://x.com/aikejugaadu" target="_blank" rel="noreferrer" className="hover:text-text-primary transition-colors">
                  X @aikejugaadu
                </a>
                <a href="https://facebook.com/aikejugaadu" target="_blank" rel="noreferrer" className="hover:text-text-primary transition-colors">
                  FB @aikejugaadu
                </a>
              </div>

              <div className="inline-flex items-center gap-2 text-text-primary/80">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Available for projects</span>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Lightbox modal */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full rounded-3xl overflow-hidden bg-surface border border-stroke"
            >
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black"
              >
                <X className="w-5 h-5" />
              </button>
              <img src={lightbox.img} alt={lightbox.title} className="w-full aspect-square object-cover" />
              <div className="p-6">
                <h3 className="text-2xl font-display italic text-text-primary">{lightbox.title}</h3>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
