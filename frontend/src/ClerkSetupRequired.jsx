export function ClerkSetupRequired() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7FAF7] px-5">
      <p className="max-w-lg text-center text-sm leading-6 text-[#46574F]">
        Add VITE_CLERK_PUBLISHABLE_KEY to frontend/.env.local, then restart the
        frontend server.
      </p>
    </main>
  )
}
