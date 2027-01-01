import {
  BadgeCheck,
  FileText,
  Home,
  MessageCircleQuestion,
  QrCode,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

export function AuthLayout({ children, headline, formWidth = '470px' }) {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#F7FAF7] lg:block">
      <BrandPanel headline={headline} />
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:ml-[55vw] lg:min-h-screen lg:w-[45vw] lg:px-14">
        <div
          className="w-full"
          style={{ maxWidth: formWidth }}
        >
          {children}
        </div>
      </section>
    </main>
  )
}

function BrandPanel({ headline }) {
  return (
    <aside className="relative h-auto overflow-hidden bg-[#103D32] px-6 py-10 text-white sm:px-10 lg:fixed lg:left-0 lg:top-0 lg:h-screen lg:w-[55vw] lg:min-h-screen lg:flex lg:flex-col lg:justify-center lg:px-[7vw] lg:py-14">
      <Link
        to="/"
        className="absolute left-6 top-8 z-20 inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-sm font-bold text-white transition hover:bg-white/20 sm:left-10 lg:left-[7vw] lg:top-10"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
        Home
      </Link>
      <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#16866A]/25 blur-3xl" />
      <div className="absolute -right-28 bottom-12 h-80 w-80 rounded-full bg-[#DDF3E9]/10 blur-3xl" />

      <div className="relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#103D32] shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight">FadeSafe</span>
          </div>
        </div>

        <div className="mt-8 max-w-xl lg:mt-12">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#A8DCC9]">
            Warranty proof that doesn't fade
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[3.2rem] lg:leading-[1.08]">
            {headline}
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-[#D7E7E1] sm:text-base">
            Keep purchase records, warranty details and complaint history in one
            calm, trusted place.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_0.72fr]">
          <ReceiptSample />
          <FeaturePoints />
        </div>
      </div>
    </aside>
  )
}

function ReceiptSample() {
  return (
    <div className="rounded-[1.6rem] border border-white/15 bg-white/[0.08] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.22)] backdrop-blur-sm sm:p-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#DDF3E9]">
          Sample receipt
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-[#DDF3E9] px-3 py-1 text-xs font-bold text-[#103D32]">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Seller-verified
        </span>
      </div>

      <div className="mt-5 rounded-2xl bg-[#F7FAF7] p-4 text-[#26352F]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#728078]">
              Warranty receipt
            </p>
            <p className="mt-2 text-sm font-bold">Purchase protected</p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white shadow-[0_8px_20px_rgba(16,61,50,0.12)]">
            <QrCode className="h-9 w-9 text-[#103D32]" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-5 border-t border-dashed border-[#CEDAD4] pt-4">
          <p className="text-xs font-semibold text-[#68786F]">
            Warranty status tracking
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: 'Active', color: 'bg-[#16866A]' },
              { label: 'Expiring', color: 'bg-[#E3A431]' },
              { label: 'Expired', color: 'bg-[#AAB6AF]' },
            ].map(({ label, color }) => (
              <div key={label} className="relative">
                <div className={`h-2 rounded-full ${color}`} />
                <p className="mt-2 text-center text-[0.68rem] font-semibold text-[#68786F]">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function FeaturePoints() {
  const features = [
    {
      icon: QrCode,
      title: 'QR receipts',
      description: 'Shop-created warranty proof.',
    },
    {
      icon: FileText,
      title: 'Old bill rescue',
      description: 'Save fading purchase records.',
    },
    {
      icon: MessageCircleQuestion,
      title: 'Guided complaints',
      description: 'Raise complaints with AI help.',
    },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
      {features.map(({ icon: Icon, title, description }) => (
        <div
          key={title}
          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#103D32]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold">{title}</p>
            <p className="mt-0.5 text-xs leading-5 text-[#D7E7E1]">
              {description}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
