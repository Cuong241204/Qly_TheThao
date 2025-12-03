import { useParams, Link } from 'react-router-dom'
import { useTournament } from '../context/TournamentContext'
import { FiArrowLeft, FiCalendar, FiEdit, FiPhone, FiMail } from 'react-icons/fi'
import { format } from 'date-fns'
import { useState } from 'react'
import RefereeModal from '../components/RefereeModal'

const RefereeDetail = () => {
  const { id } = useParams()
  const { referees, matches, teams, tournaments } = useTournament()
  const referee = referees.find(r => r.id === parseInt(id))
  const [isModalOpen, setIsModalOpen] = useState(false)

  if (!referee) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Không tìm thấy trọng tài</p>
        <Link to="/referees" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
          Quay lại danh sách
        </Link>
      </div>
    )
  }

  const refereeMatches = matches.filter(m => (m.refereeId || m.referee_id) === referee.id)
  const upcomingMatches = refereeMatches.filter(m => m.status === 'scheduled')
  const completedMatches = refereeMatches.filter(m => m.status === 'completed')

  return (
    <div className="space-y-6">
      <Link
        to="/referees"
        className="inline-flex items-center text-primary-600 hover:text-primary-700"
      >
        <FiArrowLeft className="mr-2" />
        Quay lại
      </Link>

      {/* Referee Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{referee.name}</h1>
            <div className="space-y-3">
              <div className="flex items-center text-gray-600">
                <FiPhone className="mr-3" size={20} />
                <span>{referee.phone}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <FiMail className="mr-3" size={20} />
                <span>{referee.email}</span>
              </div>
              <div className="text-gray-600">
                <span className="font-medium">Kinh nghiệm:</span> {referee.experience}
              </div>
              <span className={`
                inline-block px-3 py-1 rounded-full text-sm font-medium
                ${referee.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
              `}>
                {referee.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động'}
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 md:mt-0 flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <FiEdit className="mr-2" />
            Sửa thông tin
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-3xl font-bold text-primary-600">{refereeMatches.length}</div>
          <div className="text-gray-600 mt-2">Tổng trận đấu</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-3xl font-bold text-yellow-600">{upcomingMatches.length}</div>
          <div className="text-gray-600 mt-2">Sắp điều khiển</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-3xl font-bold text-green-600">{completedMatches.length}</div>
          <div className="text-gray-600 mt-2">Đã điều khiển</div>
        </div>
      </div>

      {/* Upcoming Matches */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <FiCalendar className="mr-2" />
          Trận đấu sắp điều khiển ({upcomingMatches.length})
        </h2>
        <div className="space-y-3">
          {upcomingMatches.length > 0 ? (
            upcomingMatches.map((match) => {
              const team1Id = match.team1Id || match.team1_id
              const team2Id = match.team2Id || match.team2_id
              const tournamentId = match.tournamentId || match.tournament_id
              const team1 = teams.find(t => t.id === team1Id)
              const team2 = teams.find(t => t.id === team2Id)
              const tournament = tournaments.find(t => t.id === tournamentId)
              return (
                <Link
                  key={match.id}
                  to="/matches"
                  className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className="text-2xl">{team1?.logo || '⚽'}</span>
                      <span className="font-medium text-gray-900">{team1?.name || 'Đội 1'}</span>
                      <span className="text-gray-400">VS</span>
                      <span className="font-medium text-gray-900">{team2?.name || 'Đội 2'}</span>
                      <span className="text-2xl">{team2?.logo || '⚽'}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <div>{tournament?.name}</div>
                      <div>{format(new Date(match.date), 'dd/MM/yyyy')} {match.time && `- ${match.time}`}</div>
                      {match.venue && <div>📍 {match.venue}</div>}
                    </div>
                  </div>
                </Link>
              )
            })
          ) : (
            <p className="text-gray-500 text-center py-4">Không có trận đấu sắp tới</p>
          )}
        </div>
      </div>

      {/* Completed Matches */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Lịch sử trận đấu ({completedMatches.length})</h2>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {completedMatches.length > 0 ? (
            completedMatches.map((match) => {
              const team1Id = match.team1Id || match.team1_id
              const team2Id = match.team2Id || match.team2_id
              const tournamentId = match.tournamentId || match.tournament_id
              const team1 = teams.find(t => t.id === team1Id)
              const team2 = teams.find(t => t.id === team2Id)
              const tournament = tournaments.find(t => t.id === tournamentId)
              return (
                <Link
                  key={match.id}
                  to="/matches"
                  className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className="text-2xl">{team1?.logo || '⚽'}</span>
                      <div>
                        <div className="font-medium text-gray-900">{team1?.name || 'Đội 1'}</div>
                        <div className="text-xl font-bold text-primary-600">{match.score1 || 0}</div>
                      </div>
                      <span className="text-gray-400">-</span>
                      <div>
                        <div className="font-medium text-gray-900">{team2?.name || 'Đội 2'}</div>
                        <div className="text-xl font-bold text-primary-600">{match.score2 || 0}</div>
                      </div>
                      <span className="text-2xl">{team2?.logo || '⚽'}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <div>{tournament?.name}</div>
                      <div>{format(new Date(match.date), 'dd/MM/yyyy')}</div>
                    </div>
                  </div>
                </Link>
              )
            })
          ) : (
            <p className="text-gray-500 text-center py-4">Chưa có trận đấu nào</p>
          )}
        </div>
      </div>

      {isModalOpen && (
        <RefereeModal
          referee={referee}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  )
}

export default RefereeDetail

