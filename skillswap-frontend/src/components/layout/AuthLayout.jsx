import { Link, Outlet } from 'react-router-dom'
import { APP_NAME } from '../../constants'
import { authPanel } from '../../data/siteContent'

function Logo({ light = false }) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2 text-lg font-bold ${light ? 'text-white' : 'text-slate-900'}`}
    >
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg ${
          light ? 'bg-white/15 text-white' : 'bg-brand-600 text-white'
        }`}
      >
        ⇄
      </span>
      {APP_NAME}
    </Link>
  )
}

// Full-screen layout for Login and Register: brand panel on the left (large screens only)
export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-linear-to-br from-brand-800 via-brand-700 to-brand-900 p-12 text-white lg:flex">
        <Logo light />
        <div>
          <h2 className="max-w-md text-3xl font-bold leading-tight">{authPanel.title}</h2>
          <p className="mt-4 max-w-md text-brand-100">{authPanel.text}</p>
        </div>
        <p className="text-sm text-brand-200">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>

      <div className="flex flex-col justify-center px-4 py-10 sm:px-8">
        <div className="mx-auto mb-8 w-full max-w-md lg:hidden">
          <Logo />
        </div>
        <div className="mx-auto w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
