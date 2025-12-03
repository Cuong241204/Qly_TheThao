import { useState } from 'react'
import { useTournament } from '../context/TournamentContext'
import { Link } from 'react-router-dom'
import { FiPlus, FiEdit, FiTrash2, FiEye } from 'react-icons/fi'
import { format } from 'date-fns'
import TournamentModal from '../components/TournamentModal'

const Tournaments = () => {
  const { tournaments, deleteTournament, teams, matches, loading } = useTournament()

  if (loading) {
    return <div className="text-center py-12">Đang tải...</div>
  }
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTournament, setEditingTournament] = useState(null)
  const [filter, setFilter] = useState('all')
  const [sportFilter, setSportFilter] = useState('all')

  const filteredTournaments = tournaments.filter(t => {
    const statusMatch = filter === 'all' || t.status === filter
    const sportMatch = sportFilter === 'all' || t.sport === sportFilter
    return statusMatch && sportMatch
  })

  const uniqueSports = [...new Set(tournaments.map(t => t.sport))]

  const handleEdit = (tournament) => {
    setEditingTournament(tournament)
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    // Find tournament to show name in confirmation
    const tournament = tournaments.find(t => t.id === id)
    const tournamentName = tournament?.name || 'giải đấu này'
    
    // Count related matches
    const relatedMatches = matches.filter(m => {
      const tournamentId = m.tournamentId || m.tournament_id
      return tournamentId === id
    })
    
    const confirmMessage = relatedMatches.length > 0
      ? `Bạn có chắc chắn muốn xóa giải đấu "${tournamentName}"?\n\n⚠️ Cảnh báo: Sẽ xóa ${relatedMatches.length} trận đấu liên quan trong database.\n\nHành động này không thể hoàn tác!`
      : `Bạn có chắc chắn muốn xóa giải đấu "${tournamentName}"?\n\nHành động này không thể hoàn tác!`
    
    if (window.confirm(confirmMessage)) {
      try {
        await deleteTournament(id)
        alert('✅ Đã xóa giải đấu và tất cả dữ liệu liên quan khỏi database!')
      } catch (error) {
        alert('❌ Có lỗi xảy ra: ' + error.message)
      }
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingTournament(null)
  }

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      upcoming: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-gray-100 text-gray-800'
    }
    const labels = {
      active: 'Đang diễn ra',
      upcoming: 'Sắp tới',
      completed: 'Đã kết thúc'
    }
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý giải đấu</h1>
          <p className="text-gray-600 mt-2">Danh sách tất cả các giải đấu</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="mt-4 sm:mt-0 flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <FiPlus className="mr-2" />
          Thêm giải đấu
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo trạng thái:</label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'active' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Đang diễn ra
            </button>
            <button
              onClick={() => setFilter('upcoming')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'upcoming' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Sắp tới
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'completed' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Đã kết thúc
            </button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo môn thể thao:</label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSportFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                sportFilter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Tất cả
            </button>
            {uniqueSports.map((sport) => (
              <button
                key={sport}
                onClick={() => setSportFilter(sport)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  sportFilter === sport ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {sport}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tournaments Grid */}
      {filteredTournaments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTournaments.map((tournament) => {
            // Get teams for this tournament from matches
            const tournamentTeamIds = matches
              .filter(m => {
                const tournamentId = m.tournamentId || m.tournament_id
                return tournamentId === tournament.id
              })
              .flatMap(m => [m.team1Id || m.team1_id, m.team2Id || m.team2_id])
              .filter((id, index, self) => id && self.indexOf(id) === index)
            const tournamentTeams = teams.filter(t => 
              tournamentTeamIds.includes(t.id) || 
              (tournament.teams && Array.isArray(tournament.teams) && tournament.teams.includes(t.id))
            )
            return (
              <div key={tournament.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{tournament.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{tournament.sport}</p>
                    {getStatusBadge(tournament.status)}
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Ngày bắt đầu:</span>{' '}
                    {format(new Date(tournament.startDate), 'dd/MM/yyyy')}
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Ngày kết thúc:</span>{' '}
                    {format(new Date(tournament.endDate), 'dd/MM/yyyy')}
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Số đội tham gia:</span> {tournamentTeams.length}
                  </div>
                </div>

                {tournament.description && (
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{tournament.description}</p>
                )}

                <div className="flex items-center space-x-2 pt-4 border-t">
                  <Link
                    to={`/tournaments/${tournament.id}`}
                    className="flex-1 flex items-center justify-center px-3 py-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
                  >
                    <FiEye className="mr-2" />
                    Xem chi tiết
                  </Link>
                  <button
                    onClick={() => handleEdit(tournament)}
                    className="px-3 py-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors"
                  >
                    <FiEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(tournament.id)}
                    className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">Chưa có giải đấu nào</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Tạo giải đấu đầu tiên
          </button>
        </div>
      )}

      {isModalOpen && (
        <TournamentModal
          tournament={editingTournament}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

export default Tournaments



