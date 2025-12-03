import { Link, useLocation } from 'react-router-dom'
import { 
  FiHome, 
  FiAward, 
  FiUsers, 
  FiCalendar, 
  FiBarChart2,
  FiMenu,
  FiX,
  FiUserCheck
} from 'react-icons/fi'
import { useState } from 'react'

const Layout = ({ children }) => {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const menuItems = [
    { path: '/', icon: FiHome, label: 'Trang chủ' },
    { path: '/tournaments', icon: FiAward, label: 'Giải đấu' },
    { path: '/teams', icon: FiUsers, label: 'Đội bóng' },
    { path: '/matches', icon: FiCalendar, label: 'Lịch thi đấu' },
    { path: '/standings', icon: FiBarChart2, label: 'Bảng xếp hạng' },
    { path: '/referees', icon: FiUserCheck, label: 'Trọng tài' },
  ]

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        <div className="flex items-center justify-between p-6 border-b">
          <h1 className="text-2xl font-bold text-primary-600">
            <FiAward className="inline mr-2" />
            Tournament Manager
          </h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <FiX size={24} />
          </button>
        </div>

        <nav className="mt-6">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center px-6 py-3 text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors
                  ${isActive(item.path) ? 'bg-primary-50 text-primary-600 border-r-4 border-primary-600' : ''}
                `}
              >
                <Icon className="mr-3" size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Mobile header */}
        <header className="lg:hidden bg-white shadow-sm sticky top-0 z-30">
          <div className="flex items-center justify-between p-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-500 hover:text-gray-700"
            >
              <FiMenu size={24} />
            </button>
            <h1 className="text-xl font-bold text-primary-600">
              <FiAward className="inline mr-2" />
              Tournament Manager
            </h1>
            <div className="w-8" /> {/* Spacer */}
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout


