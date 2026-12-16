import { APP_NAME, TAGLINE } from '../../constants'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p>
          © {new Date().getFullYear()} {APP_NAME}. {TAGLINE}.
        </p>
        <p>Built as a student project.</p>
      </div>
    </footer>
  )
}