import { useTournament } from '../context/TournamentContext'
import { FiAward, FiUsers, FiCalendar, FiTrendingUp } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'

const Dashboard = () => {
  const { tournaments, teams, matches, loading, error } = useTournament()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center bg-red-50 p-6 rounded-lg">
          <p className="text-red-600 font-medium">Lỗi kết nối: {error}</p>
          <p className="text-sm text-gray-600 mt-2">Vui lòng kiểm tra backend server đã chạy chưa</p>
        </div>
      </div>
    )
  }

  const activeTournaments = tournaments.filter(t => t.status === 'active').length
  const totalTeams = teams.length
  const upcomingMatches = matches.filter(m => m.status === 'scheduled').length
  const completedMatches = matches.filter(m => m.status === 'completed').length

  const recentTournaments = tournaments.slice(0, 3)
  const upcomingMatchesList = matches
    .filter(m => m.status === 'scheduled')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5)

  const stats = [
    {
      title: 'Giải đấu đang diễn ra',
      value: activeTournaments,
      icon: FiAward,
      color: 'bg-blue-500',
      link: '/tournaments'
    },
    {
      title: 'Tổng số đội',
      value: totalTeams,
      icon: FiUsers,
      color: 'bg-green-500',
      link: '/teams'
    },
    {
      title: 'Trận đấu sắp tới',
      value: upcomingMatches,
      icon: FiCalendar,
      color: 'bg-yellow-500',
      link: '/matches'
    },
    {
      title: 'Trận đấu đã hoàn thành',
      value: completedMatches,
      icon: FiTrendingUp,
      color: 'bg-purple-500',
      link: '/matches'
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Trang chủ</h1>
        <p className="text-gray-600 mt-2">Tổng quan về hệ thống quản lý giải đấu</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Link
              key={index}
              to={stat.link}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-full text-white`}>
                  <Icon size={24} />
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tournaments */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Giải đấu gần đây</h2>
            <Link to="/tournaments" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              Xem tất cả
            </Link>
          </div>
          <div className="space-y-4">
            {recentTournaments.length > 0 ? (
              recentTournaments.map((tournament) => (
                <Link
                  key={tournament.id}
                  to={`/tournaments/${tournament.id}`}
                  className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-primary-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{tournament.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{tournament.sport}</p>
                    </div>
                    <span className={`
                      px-3 py-1 rounded-full text-xs font-medium
                      ${tournament.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                      ${tournament.status === 'upcoming' ? 'bg-yellow-100 text-yellow-800' : ''}
                      ${tournament.status === 'completed' ? 'bg-gray-100 text-gray-800' : ''}
                    `}>
                      {tournament.status === 'active' ? 'Đang diễn ra' : ''}
                      {tournament.status === 'upcoming' ? 'Sắp tới' : ''}
                      {tournament.status === 'completed' ? 'Đã kết thúc' : ''}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Chưa có giải đấu nào</p>
            )}
          </div>
        </div>

        {/* Upcoming Matches */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Trận đấu sắp tới</h2>
            <Link to="/matches" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              Xem tất cả
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingMatchesList.length > 0 ? (
              upcomingMatchesList.map((match) => {
                const team1Id = match.team1Id || match.team1_id
                const team2Id = match.team2Id || match.team2_id
                const team1 = teams.find(t => t.id === team1Id)
                const team2 = teams.find(t => t.id === team2Id)
                return (
                  <Link
                    key={match.id}
                    to="/matches"
                    className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-primary-300 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium hover:text-primary-600">{team1?.name || 'Đội 1'}</span>
                        <span className="text-gray-400">vs</span>
                        <span className="text-sm font-medium hover:text-primary-600">{team2?.name || 'Đội 2'}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>{format(new Date(match.date), 'dd/MM/yyyy')} - {match.time}</span>
                      <span>{match.venue}</span>
                    </div>
                  </Link>
                )
              })
            ) : (
              <p className="text-gray-500 text-center py-4">Không có trận đấu sắp tới</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard


