import { Clock3 } from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout.jsx'

export function InProgressPage() {
  return (
    <DashboardLayout>
      <div className="mx-auto flex min-h-[55vh] max-w-xl items-center justify-center text-center">
        <div>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
            <Clock3 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#103D32]">
            In progress
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            This FadeSafe page is being prepared.
          </p>
        </div>
      </div>
    </DashboardLayout>
  )
}
