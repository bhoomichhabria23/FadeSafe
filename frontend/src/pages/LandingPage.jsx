import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  Camera,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  FileCheck2,
  FileSearch,
  Menu,
  MessageCircle,
  PackageCheck,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Store,
  Upload,
  UserRound,
  X,
} from 'lucide-react'

const receiptStages = [
  { position: 0, label: 'Day 1', description: 'Paper receipt is completely clear.' },
  { position: 10, label: 'Month 1', description: 'Slight fading.' },
  { position: 30, label: 'Month 3', description: 'Noticeable fading.' },
  { position: 50, label: 'Month 5', description: 'Text becomes harder to read.' },
  { position: 70, label: 'Month 7', description: 'Significant fading.' },
  { position: 100, label: 'Month 10', description: 'Receipt is almost unreadable.' },
]

const problemCards = [
  {
    icon: ReceiptText,
    title: 'Bills fade',
    description:
      'Thermal paper receipts can lose their printed information over time, making purchase details difficult to recover.',
  },
  {
    icon: FileSearch,
    title: 'Bills get lost',
    description:
      'Paper receipts are easily misplaced, damaged or accidentally thrown away.',
  },
  {
    icon: MessageCircle,
    title: 'Complaints get scattered',
    description:
      'Purchase-related complaints and conversations become difficult to track across disconnected records.',
  },
]

const customerSteps = [
  {
    icon: UserRound,
    title: 'Register and access',
    description: 'Register and access your customer dashboard.',
  },
  {
    icon: ReceiptText,
    title: 'Manage digital receipts',
    description: 'View and manage your digital receipts.',
  },
  {
    icon: BellRing,
    title: 'Track warranties',
    description: 'Track product warranties and purchase details.',
  },
  {
    icon: ClipboardCheck,
    title: 'Manage complaints',
    description: 'Submit and manage complaints from your dashboard.',
  },
]

const sellerSteps = [
  {
    icon: Store,
    title: 'Register your shop',
    description: 'Register and access the seller dashboard.',
  },
  {
    icon: PackageCheck,
    title: 'Manage records',
    description: 'Manage customer purchase and receipt records.',
  },
  {
    icon: BadgeCheck,
    title: 'Verify old bills',
    description: 'Verify submitted old bills where applicable.',
  },
  {
    icon: MessageCircle,
    title: 'Respond to complaints',
    description: 'Review and respond to customer complaints.',
  },
]

const rescueSteps = [
  {
    icon: Camera,
    title: 'Upload a Photo',
    description: 'Customer uploads an image of an old paper bill.',
  },
  {
    icon: FileSearch,
    title: 'OCR Extraction',
    description: 'The system extracts relevant purchase information.',
  },
  {
    icon: CircleCheck,
    title: 'Customer Confirmation',
    description: 'Customer reviews and confirms the extracted details.',
  },
  {
    icon: BadgeCheck,
    title: 'Seller Verification',
    description: 'Seller checks and verifies the submitted details.',
  },
]

const featureCards = [
  {
    icon: QrCode,
    title: 'Digital QR Receipts',
    description: 'Access organised digital purchase records through QR-enabled receipts.',
  },
  {
    icon: ShieldCheck,
    title: 'Warranty Tracking',
    description: 'Keep track of product warranty information and purchase details.',
  },
  {
    icon: FileCheck2,
    title: 'AI Complaint Drafts',
    description: 'Get assistance drafting clear and structured product-related complaints.',
  },
  {
    icon: MessageCircle,
    title: 'Complaint Chat',
    description: 'Manage complaint-related communication through the application.',
  },
]

function BrandMark({ light = false, large = false, mint = false }) {
  return (
    <span className={`flex items-center ${large ? 'gap-3' : 'gap-2.5'}`}>
      <span
        className={`flex items-center justify-center rounded-xl ${
          large ? 'h-11 w-11' : 'h-10 w-10'
        } ${
          light
            ? mint
              ? 'bg-[#DDF3E9] text-[#103F32]'
              : 'bg-white text-[#103F32]'
            : 'bg-[#103F32] text-white'
        }`}
      >
        <ShieldCheck
          className={large ? 'h-6 w-6' : 'h-5 w-5'}
          aria-hidden="true"
        />
      </span>
      <span
        className={`${large ? 'text-2xl' : 'text-xl'} font-bold tracking-tight ${
          light ? 'text-white' : 'text-[#103F32]'
        }`}
      >
        FadeSafe
      </span>
    </span>
  )
}

function DigitalReceiptScreenshot({ darken = false }) {
  return (
    <div className="h-full min-h-[330px] overflow-hidden rounded-[1.55rem] border border-[#DCE6E0] bg-white shadow-[0_24px_60px_rgba(16,63,50,0.12)]">
      <img
        src="/assets/fadesafe-digital-warranty-receipt.png"
        alt="FadeSafe digital receipt"
        className={`h-full min-h-[330px] w-full object-contain ${
          darken ? 'brightness-[0.9] contrast-[1.04]' : ''
        }`}
      />
    </div>
  )
}

function PaperInvoiceScreenshot({ progress = 0 }) {
  const readability = Math.max(0.18, 1 - progress * 0.009)
  const blur = 0.2 + progress * 0.025

  return (
    <div className="h-full min-h-[330px] overflow-hidden rounded-[1.55rem] border border-[#DCE6E0] bg-white shadow-[0_24px_60px_rgba(16,63,50,0.12)]">
      <img
        src="/assets/hp-pavilion-laptop-invoice.png"
        alt="HP Pavilion laptop paper invoice"
        className="h-full min-h-[330px] w-full object-contain transition-[opacity,filter] duration-500"
        style={{ opacity: readability, filter: `blur(${blur}px)` }}
      />
    </div>
  )
}

export function LandingPage() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [fadingProgress, setFadingProgress] = useState(0)
  const [workflowTab, setWorkflowTab] = useState('customer')

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const items = document.querySelectorAll('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [workflowTab])

  const scrollToSection = (id) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const openSignup = (accountType) => {
    navigate('/signup', { state: { accountType } })
  }

  const nearestStage = [...receiptStages]
    .reverse()
    .find((stage) => fadingProgress >= stage.position)

  const workflowSteps = workflowTab === 'customer' ? customerSteps : sellerSteps

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7FAF7] text-[#26352F]">
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b border-[#08271F] bg-[#0B3028] transition-all duration-300 ${
          scrolled
            ? 'shadow-[0_8px_24px_rgba(16,61,50,0.20)]'
            : 'shadow-[0_8px_24px_rgba(16,61,50,0.16)]'
        }`}
      >
        <nav className="mx-auto grid h-20 max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 lg:px-10">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            aria-label="Go to top"
            className="border-0 bg-transparent p-0"
          >
            <BrandMark light large mint />
          </button>

          <div className="hidden items-center justify-self-center gap-8 lg:flex">
            <button type="button" onClick={() => scrollToSection('problem')} className="nav-link">
              The Problem
            </button>
            <button type="button" onClick={() => scrollToSection('how-it-works')} className="nav-link">
              How It Works
            </button>
            <button type="button" onClick={() => scrollToSection('old-bills')} className="nav-link">
              Old Bill Rescue
            </button>
            <button type="button" onClick={() => scrollToSection('features')} className="nav-link">
              Features
            </button>
          </div>

          <div className="hidden items-center justify-self-end gap-3 lg:flex">
            <Link
              to="/login"
              className="rounded-xl px-4 py-3 text-base font-bold text-[#D2E5DA] transition hover:bg-white/10 hover:text-white"
            >
              Login
            </Link>
            <button
              type="button"
              onClick={() => openSignup('customer')}
              className="rounded-xl bg-[#168568] px-6 py-3.5 text-base font-bold text-white shadow-[0_10px_24px_rgba(0,0,0,0.20)] transition hover:-translate-y-0.5 hover:bg-[#11765D]"
            >
              Get Started
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="col-start-3 flex h-11 w-11 justify-self-end items-center justify-center rounded-xl border border-white/20 bg-white/5 text-white lg:hidden"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {menuOpen ? (
          <div className="border-t border-white/15 bg-[#0B3028] px-5 py-5 shadow-[0_18px_40px_rgba(16,61,50,0.20)] lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {[
                ['The Problem', 'problem'],
                ['How It Works', 'how-it-works'],
                ['Old Bill Rescue', 'old-bills'],
                ['Features', 'features'],
              ].map(([label, id]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollToSection(id)}
                  className="flex h-12 items-center justify-between rounded-xl px-3 text-left text-base font-bold text-white"
                >
                  {label}
                  <ChevronRight className="h-4 w-4" />
                </button>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-12 items-center justify-center rounded-xl border border-white/25 text-sm font-bold text-white"
                >
                  Login
                </Link>
                <button
                  type="button"
                  onClick={() => openSignup('customer')}
                  className="h-12 rounded-xl bg-[#168568] text-base font-bold text-white"
                >
                  Get Started
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <section id="hero" className="relative bg-[#E5F1E9] pt-20 text-[#103F32]">
        <div className="absolute left-[-10rem] top-28 h-80 w-80 rounded-full bg-[#168568]/15 blur-3xl" />
        <div className="relative mx-auto grid min-h-[680px] max-w-[1500px] items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 lg:px-10 lg:py-20 xl:gap-16">
          <div data-reveal className="reveal max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#168568] shadow-sm">
              <ShieldCheck className="h-4 w-4" />
              Purchase records, preserved
            </div>
            <h1 className="mt-7 text-5xl font-bold leading-[1.02] tracking-[-0.04em] text-[#103F32] sm:text-6xl lg:text-[4.6rem]">
              Save it before it fades.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-[#68786F] sm:text-xl">
              Your bills shouldn't disappear with time. FadeSafe keeps your purchase records, warranties and complaints organised in one digital space.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => openSignup('customer')}
                className="flex h-14 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-[#103F32] shadow-[0_16px_32px_rgba(0,0,0,0.20)] transition hover:-translate-y-0.5 hover:bg-[#E5F1E9]"
              >
                I'm a customer
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openSignup('shopOwner')}
                className="flex h-14 items-center justify-center gap-2 rounded-xl border border-[#CFE0D6] bg-white px-6 text-sm font-bold text-[#103F32] transition hover:-translate-y-0.5 hover:bg-[#F7FAF7]"
              >
                I'm a shop owner
                <Store className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div data-reveal className="reveal relative mx-auto w-full max-w-[620px]">
            <div className="absolute -inset-8 rounded-full bg-[#168568]/15 blur-3xl" />
            <div className="relative rotate-[1deg] rounded-[2rem] border border-white/70 bg-white/90 p-4 shadow-[0_30px_80px_rgba(16,63,50,0.16)] backdrop-blur-sm sm:p-6">
              <div className="absolute -left-5 top-16 z-10 hidden items-center gap-2 rounded-xl border border-[#DCE6E0] bg-white px-3 py-2 text-xs font-bold text-[#103F32] shadow-lg sm:flex">
                <QrCode className="h-4 w-4 text-[#168568]" />
                QR receipt
              </div>
              <DigitalReceiptScreenshot darken />
              <div className="absolute -bottom-5 right-5 flex items-center gap-2 rounded-full border border-[#E5F1E9] bg-white px-4 py-2 text-xs font-bold text-[#168568] shadow-lg">
                <BadgeCheck className="h-4 w-4" />
                Digital receipt preview
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="scroll-mt-20 bg-[#103F32] py-24 text-white sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div data-reveal className="reveal mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#D2E5DA]">
              Preserve the original
            </p>
            <h2 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              A paper bill fades. Your digital record doesn't.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#D2E5DA]">
              Paper receipts deteriorate over time. FadeSafe helps preserve your purchase records digitally.
            </p>
          </div>

          <div data-reveal className="reveal mt-12">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-white">Paper Receipt</span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-[#D2E5DA]">
                    {nearestStage?.label}
                  </span>
                </div>
                <div className="transition duration-500">
                  <PaperInvoiceScreenshot progress={fadingProgress} />
                </div>
              </div>
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-white">FadeSafe Digital Copy</span>
                  <span className="flex items-center gap-1.5 rounded-full bg-[#E5F1E9] px-3 py-1 text-xs font-bold text-[#103F32]">
                    <CircleCheck className="h-3.5 w-3.5" />
                    Always clear
                  </span>
                </div>
                <DigitalReceiptScreenshot />
              </div>
            </div>

            <div className="mx-auto mt-10 max-w-4xl rounded-[1.5rem] border border-white/10 bg-white/[0.07] p-5 sm:p-7">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D2E5DA]">
                    Selected
                  </p>
                  <p className="mt-1 text-xl font-bold text-white">{nearestStage?.label}</p>
                </div>
                <p className="max-w-sm text-right text-sm leading-6 text-[#D2E5DA]">
                  {nearestStage?.description}
                </p>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={fadingProgress}
                onChange={(event) => setFadingProgress(Number(event.target.value))}
                aria-label="Bill fading stage"
                className="fade-slider mt-6 w-full"
              />
              <div className="mt-3 flex justify-between text-xs font-bold text-[#D2E5DA]">
                <span>Day 1</span>
                <span>Month 10</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="problem" className="scroll-mt-20 bg-[#E5F1E9] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div data-reveal className="reveal max-w-2xl">
            <p className="section-label">The Problem</p>
            <h2 className="section-heading mt-4">What goes wrong with paper bills?</h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {problemCards.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                data-reveal
                className="reveal group rounded-[1.5rem] border border-[#E2ECE6] bg-white p-7 shadow-[0_16px_40px_rgba(16,63,50,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[#C6DCD1] hover:shadow-[0_22px_50px_rgba(16,63,50,0.10)]"
                style={{ transitionDelay: `${index * 80}ms` }}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F1E9] text-[#168568] transition group-hover:bg-[#168568] group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-[#103F32]">{title}</h3>
                <p className="mt-3 leading-7 text-[#68786F]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 bg-[#103F32] py-24 text-white sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div data-reveal className="reveal flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="section-label !text-[#D2E5DA]">How FadeSafe works</p>
              <h2 className="section-heading mt-4 !text-white">One clear workflow for every role.</h2>
            </div>
            <div className="flex rounded-xl border border-white/20 bg-white/10 p-1.5">
              {['customer', 'seller'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setWorkflowTab(tab)}
                  className={`h-11 rounded-lg px-5 text-sm font-bold capitalize transition ${
                    workflowTab === tab
                      ? 'bg-[#E5F1E9] text-[#103F32] shadow-sm'
                      : 'text-[#D2E5DA] hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                data-reveal
                className="reveal relative rounded-[1.5rem] border border-white/60 bg-[#F7FAF7] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.12)]"
              >
                {index < workflowSteps.length - 1 ? (
                  <div className="absolute right-[-1rem] top-12 z-10 hidden h-px w-8 bg-[#BFD0C7] lg:block" />
                ) : null}
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F1E9] text-[#168568]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-3xl font-bold text-[#168568]">0{index + 1}</span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-[#103F32]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#68786F]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="old-bills" className="scroll-mt-20 bg-[#E5F1E9] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div data-reveal className="reveal mx-auto max-w-3xl text-center">
            <p className="section-label">Old Bill Rescue</p>
            <h2 className="section-heading mt-4">Still have that old bill? Save it now.</h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#68786F]">
              FadeSafe helps customers recover purchase records using an existing bill image and a seller verification process.
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {rescueSteps.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                data-reveal
                className="reveal relative rounded-[1.5rem] border border-[#D9E7DF] bg-white p-6"
              >
                {index < rescueSteps.length - 1 ? (
                  <div className="absolute right-[-1.25rem] top-12 z-10 hidden h-px w-10 bg-[#AFCABC] lg:block" />
                ) : null}
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#103F32] text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.12em] text-[#168568]">
                  Step 0{index + 1}
                </p>
                <h3 className="mt-2 text-lg font-bold text-[#103F32]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#68786F]">{description}</p>
              </article>
            ))}
          </div>
          <div data-reveal className="reveal mt-8 overflow-hidden rounded-[1.75rem] border border-[#D9E7DF] bg-white p-3 shadow-[0_20px_50px_rgba(16,61,50,0.08)]">
            <img
              src="/assets/fadesafe-old-bill-rescue.png"
              alt="FadeSafe old bill rescue workflow"
              className="h-[320px] w-full rounded-[1.25rem] object-cover object-top sm:h-[460px]"
            />
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-20 bg-[#F7FAF7] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div data-reveal className="reveal max-w-3xl">
            <p className="section-label">Features</p>
            <h2 className="section-heading mt-4">Everything your purchase records need, in one place.</h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featureCards.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                data-reveal
                className="reveal group relative min-h-[245px] overflow-hidden rounded-[1.6rem] border border-[#DCE6E0] bg-[linear-gradient(145deg,#FFFFFF_0%,#FFFFFF_58%,#F2F7F3_100%)] p-7 shadow-[0_14px_36px_rgba(16,63,50,0.05)] transition duration-300 hover:-translate-y-1.5 hover:border-[#A9CDBA] hover:shadow-[0_24px_54px_rgba(16,63,50,0.12)]"
                style={{ transitionDelay: `${index * 70}ms` }}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#168568_0%,#A9CDBA_55%,transparent_100%)] opacity-70 transition-opacity group-hover:opacity-100" />
                <span aria-hidden="true" className="absolute right-6 top-3 text-5xl font-extrabold tracking-tight text-[#103F32]">
                  0{index + 1}
                </span>
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D6E8DD] bg-[#E5F1E9] text-[#168568] shadow-[0_8px_18px_rgba(16,63,50,0.08)] transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-[#103F32] group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-6 text-lg font-bold text-[#103F32]">{title}</h3>
                <p className="mt-3 max-w-[18rem] text-sm leading-6 text-[#46574F]">{description}</p>
              </article>
            ))}
          </div>

          <div data-reveal className="reveal mt-8 rounded-[1.75rem] border border-[#DCE6E0] bg-[linear-gradient(135deg,#FFFFFF_0%,#F7FAF7_100%)] p-6 shadow-[0_16px_40px_rgba(16,63,50,0.06)] sm:p-8">
            <div className="grid gap-6 md:grid-cols-[0.38fr_0.62fr] md:items-center">
              <div>
                <p className="section-label">Verification and Trust</p>
                <h3 className="mt-3 text-2xl font-bold text-[#103F32]">Two labels, one clear distinction.</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#DCE6E0] bg-white p-5 shadow-[0_8px_24px_rgba(16,63,50,0.04)]">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E0] bg-[#F7FAF7] px-3 py-1.5 text-xs font-bold text-[#46574F]">
                    <Upload className="h-3.5 w-3.5" />
                    Customer-uploaded
                  </span>
                  <p className="mt-3 text-sm leading-6 text-[#46574F]">
                    Submitted by a customer. It does not automatically mean the seller has verified it.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#CFE0D6] bg-[#E5F1E9] p-5 shadow-[0_8px_24px_rgba(16,63,50,0.06)]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#103F32] px-3 py-1.5 text-xs font-bold text-white">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Seller-verified
                  </span>
                  <p className="mt-3 text-sm leading-6 text-[#46574F]">
                    The seller has reviewed and confirmed the relevant purchase information.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F7FAF7] px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10">
        <div data-reveal className="reveal relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#103F32_0%,#168568_100%)] px-6 py-16 text-center text-white shadow-[0_28px_70px_rgba(16,63,50,0.18)] sm:px-10 sm:py-20">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -right-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="relative mx-auto max-w-3xl">
            <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Don't let your purchase records fade away.
            </h2>
            <p className="mt-5 text-lg leading-8 text-[#D2E5DA]">
              Keep your receipts, warranties and complaints organised with FadeSafe.
            </p>
            <button
              type="button"
              onClick={() => openSignup('customer')}
              className="mt-8 inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-white px-7 text-sm font-bold text-[#103F32] shadow-[0_16px_32px_rgba(0,0,0,0.16)] transition hover:-translate-y-0.5"
            >
              Get Started with FadeSafe
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <footer className="relative overflow-hidden border-t border-[#168568]/30 bg-[#103F32] text-white">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#168568]/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
          <div className="grid gap-12 md:grid-cols-[1fr_auto_auto] md:gap-20">
            <div className="max-w-sm">
              <BrandMark light />
              <p className="mt-5 text-sm leading-7 text-[#D2E5DA]">
                Digital purchase records, warranties and complaint support in one organised place.
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A9CDBA]">Explore</p>
              <div className="mt-5 grid gap-3.5 text-sm font-semibold text-[#D2E5DA]">
                <button type="button" onClick={() => scrollToSection('problem')} className="text-left transition-colors hover:text-white">The Problem</button>
                <button type="button" onClick={() => scrollToSection('how-it-works')} className="text-left transition-colors hover:text-white">How It Works</button>
                <button type="button" onClick={() => scrollToSection('features')} className="text-left transition-colors hover:text-white">Features</button>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A9CDBA]">Project</p>
              <div className="mt-5 grid gap-3.5 text-sm font-semibold text-[#D2E5DA]">
                <a href="https://github.com/bhoomichhabria23/FadeSafe" target="_blank" rel="noreferrer" className="transition-colors hover:text-white">
                  GitHub Repository
                </a>
                <span className="w-fit rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white">
                  Code Queens
                </span>
              </div>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-[#A9CDBA] sm:flex-row sm:items-center sm:justify-between">
            <span className="font-semibold tracking-[0.08em]">SAVE IT BEFORE IT FADES</span>
          </div>
        </div>
      </footer>
    </main>
  )
}
