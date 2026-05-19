import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import BreakingNewsTicker from '../common/BreakingNewsTicker'

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950">
      <Navbar />
      <BreakingNewsTicker />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
