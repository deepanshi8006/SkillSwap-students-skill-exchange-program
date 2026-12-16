import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import { APP_NAME } from '../../constants'

export default function AppLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main"><Outlet /></main>
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand"><span className="brand-mark">⇄</span><span>{APP_NAME}</span></div>
          <p>Share what you know. Learn what you love.</p>
          <span className="footer-copy">© {new Date().getFullYear()} SkillSwap</span>
        </div>
      </footer>
    </div>
  )
}
