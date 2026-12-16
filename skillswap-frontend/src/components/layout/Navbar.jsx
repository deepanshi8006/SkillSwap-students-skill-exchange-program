import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { APP_NAME, NAV_LINKS } from '../../constants'
import useAuth from '../../hooks/useAuth'
import Avatar from '../ui/Avatar'
import Button from '../ui/Button'

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-brand-50 text-brand-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('skillswap-theme') === 'dark'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
    localStorage.setItem('skillswap-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])
  const { user, isAuthenticated, loading, logout } = useAuth()
  const navigate = useNavigate()

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = () => {
    closeMenu()
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            ⇄
          </span>
          {APP_NAME}
        </Link>

        {/* Desktop links (only for logged-in students) */}
        {isAuthenticated && (
          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </div>
        )}

        {/* Desktop right side */}
        <div className="hidden items-center gap-2 md:flex">
          <button type="button" className="theme-toggle" onClick={() => setDarkMode((value) => !value)} aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'} title={darkMode ? 'Light mode' : 'Dark mode'}>
            <span aria-hidden="true">{darkMode ? '☀' : '☾'}</span>
          </button>
          {loading ? null : isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-slate-100"
              >
                <Avatar name={user.name} id={user.id} size="sm" />
                <span className="text-sm font-medium text-slate-700">
                  {user.name.split(' ')[0]}
                </span>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost">
                Log in
              </Button>
              <Button to="/register">Sign up</Button>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button type="button" className="theme-toggle" onClick={() => setDarkMode((value) => !value)} aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}>
            <span aria-hidden="true">{darkMode ? '☀' : '☾'}</span>
          </button>
          <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && !loading && (
        <div className="space-y-1 border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          {isAuthenticated ? (
            <>
              {NAV_LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} className={navLinkClass} onClick={closeMenu}>
                  {link.label}
                </NavLink>
              ))}
              <NavLink to="/profile" className={navLinkClass} onClick={closeMenu}>
                My profile
              </NavLink>
              <div className="pt-2">
                <Button variant="secondary" className="w-full" onClick={handleLogout}>
                  Log out
                </Button>
              </div>
            </>
          ) : (
            <div className="flex gap-2 pt-1">
              <Button to="/login" variant="secondary" className="flex-1" onClick={closeMenu}>
                Log in
              </Button>
              <Button to="/register" className="flex-1" onClick={closeMenu}>
                Sign up
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
