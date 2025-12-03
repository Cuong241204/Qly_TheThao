import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTournament } from '../context/TournamentContext'
import { FiPlus, FiEdit, FiTrash2, FiCheckCircle } from 'react-icons/fi'
import { format } from 'date-fns'
import MatchModal from '../components/MatchModal'
import ScoreModal from '../components/ScoreModal'

const Matches = () => {
  const { matches, teams, tournaments, referees, deleteMatch } = useTournament()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isScoreModalOpen, setIsScoreModalOpen] = useState(false)
  const [editingMatch, setEditingMatch] = useState(null)
  const [scoringMatch, setScoringMatch] = useState(null)
  const [filter, setFilter] = useState('all')
  const [tournamentFilter, setTournamentFilter] = useState('all')

  const filteredMatches = matches.filter(m => {
    const statusMatch = filter === 'all' || m.status === filter
    const tournamentMatch = tournamentFilter === 'all' || m.tournamentId === parseInt(tournamentFilter)
    return statusMatch && tournamentMatch
  })

  const sortedMatches = [...filteredMatches].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time || '00:00'}`)
    const dateB = new Date(`${b.date}T${b.time || '00:00'}`)
    return dateB - dateA
  })

  const handleEdit = (match) => {
    setEditingMatch(match)
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    // Find match to show details in confirmation
    const match = matches.find(m => m.id === id)
    if (!match) return
    
    const team1Id = match.team1Id || match.team1_id
    const team2Id = match.team2Id || match.team2_id
    const team1 = teams.find(t => t.id === team1Id)
    const team2 = teams.find(t => t.id === team2Id)
    
    const matchInfo = `${team1?.name || 'Đội 1'} vs ${team2?.name || 'Đội 2'}`
    const isCompleted = match.status === 'completed'
    
    const confirmMessage = isCompleted
      ? `Bạn có chắc chắn muốn xóa trận đấu "${matchInfo}"?\n\n⚠️ Cảnh báo: Trận đấu đã hoàn thành, thống kê đội sẽ bị hoàn nguyên.\n\nHành động này không thể hoàn tác!`
      : `Bạn có chắc chắn muốn xóa trận đấu "${matchInfo}"?\n\nHành động này không thể hoàn tác!`
    
    if (window.confirm(confirmMessage)) {
      try {
        await deleteMatch(id)
        alert('✅ Đã xóa trận đấu khỏi database!')
      } catch (error) {
        alert('❌ Có lỗi xảy ra: ' + error.message)
      }
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingMatch(null)
  }

  const handleEnterScore = (match) => {
    setScoringMatch(match)
    setIsScoreModalOpen(true)
  }

  const handleCloseScoreModal = () => {
    setIsScoreModalOpen(false)
    setScoringMatch(null)
  }

  const getStatusBadge = (status) => {
    const styles = {
      scheduled: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    }
    const labels = {
      scheduled: 'Sắp diễn ra',
      completed: 'Đã hoàn thành',
      cancelled: 'Đã hủy'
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
          <h1 className="text-3xl font-bold text-gray-900">Lịch thi đấu</h1>
          <p className="text-gray-600 mt-2">Quản lý tất cả các trận đấu</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="mt-4 sm:mt-0 flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <FiPlus className="mr-2" />
          Thêm trận đấu
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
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
            onClick={() => setFilter('scheduled')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'scheduled' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Sắp diễn ra
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'completed' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Đã hoàn thành
          </button>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Lọc theo giải đấu:
          </label>
          <select
            value={tournamentFilter}
            onChange={(e) => setTournamentFilter(e.target.value)}
            className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">Tất cả giải đấu</option>
            {tournaments.map((tournament) => (
              <option key={tournament.id} value={tournament.id}>
                {tournament.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Matches List */}
      {sortedMatches.length > 0 ? (
        <div className="space-y-4">
          {sortedMatches.map((match) => {
            const team1Id = match.team1Id || match.team1_id
            const team2Id = match.team2Id || match.team2_id
            const tournamentId = match.tournamentId || match.tournament_id
            const refereeId = match.refereeId || match.referee_id
            const team1 = teams.find(t => t.id === team1Id)
            const team2 = teams.find(t => t.id === team2Id)
            const tournament = tournaments.find(t => t.id === tournamentId)
            const referee = refereeId ? referees.find(r => r.id === refereeId) : null

            return (
              <div key={match.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <Link to={tournament ? `/tournaments/${tournament.id}` : '#'} className="text-sm font-medium text-gray-700 hover:text-primary-600">
                        {tournament?.name || 'Chưa gán giải đấu'}
                      </Link>
                      {getStatusBadge(match.status)}
                    </div>

                    <div className="flex items-center space-x-4 mb-4">
                      <Link to={team1 ? `/teams/${team1.id}` : '#'} className="flex items-center space-x-3 flex-1 hover:opacity-80 transition-opacity">
                        <div className="text-3xl">{team1?.logo || '⚽'}</div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900 hover:text-primary-600">{team1?.name || 'Đội 1'}</div>
                          {match.status === 'completed' && (
                            <div className="text-2xl font-bold text-primary-600">{match.score1 || 0}</div>
                          )}
                        </div>
                      </Link>

                      <div className="text-gray-400 font-medium">VS</div>

                      <Link to={team2 ? `/teams/${team2.id}` : '#'} className="flex items-center space-x-3 flex-1 hover:opacity-80 transition-opacity">
                        <div className="flex-1 text-right">
                          <div className="font-semibold text-gray-900 hover:text-primary-600">{team2?.name || 'Đội 2'}</div>
                          {match.status === 'completed' && (
                            <div className="text-2xl font-bold text-primary-600">{match.score2 || 0}</div>
                          )}
                        </div>
                        <div className="text-3xl">{team2?.logo || '⚽'}</div>
                      </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <span>{format(new Date(match.date), 'dd/MM/yyyy')}</span>
                      {match.time && <span>{match.time}</span>}
                      {match.venue && <span>📍 {match.venue}</span>}
                      {referee && (
                        <Link to={`/referees/${referee.id}`} className="hover:text-primary-600">
                          👨‍⚖️ {referee.name}
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 mt-4 md:mt-0 md:ml-4">
                    {match.status === 'scheduled' && (
                      <button
                        onClick={() => handleEnterScore(match)}
                        className="px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                      >
                        <FiCheckCircle className="mr-2 inline" />
                        Nhập kết quả
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(match)}
                      className="px-4 py-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors"
                    >
                      <FiEdit className="mr-2 inline" />
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(match.id)}
                      className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <FiTrash2 className="mr-2 inline" />
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">Chưa có trận đấu nào</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Thêm trận đấu đầu tiên
          </button>
        </div>
      )}

      {isModalOpen && (
        <MatchModal
          match={editingMatch}
          onClose={handleCloseModal}
        />
      )}

      {isScoreModalOpen && scoringMatch && (
        <ScoreModal
          match={scoringMatch}
          onClose={handleCloseScoreModal}
        />
      )}
    </div>
  )
}

export default Matches


