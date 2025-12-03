import { useParams, Link } from 'react-router-dom'
import { useTournament } from '../context/TournamentContext'
import { FiArrowLeft, FiUsers, FiAward, FiCalendar, FiEdit, FiPlus } from 'react-icons/fi'
import { format } from 'date-fns'
import { useState } from 'react'
import PlayerModal from '../components/PlayerModal'
import TeamModal from '../components/TeamModal'
import { playersAPI } from '../services/api'

const TeamDetail = () => {
  const { id } = useParams()
  const { teams, players, tournaments, matches } = useTournament()
  const team = teams.find(t => t.id === parseInt(id))
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false)
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false)

  if (!team) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Không tìm thấy đội bóng</p>
        <Link to="/teams" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
          Quay lại danh sách
        </Link>
      </div>
    )
  }

  const teamPlayers = players.filter(p => p.teamId === team.id)
  // Get tournaments that include this team
  const teamTournamentIds = matches
    .filter(m => (m.team1Id === team.id || m.team1_id === team.id) || (m.team2Id === team.id || m.team2_id === team.id))
    .map(m => m.tournamentId || m.tournament_id)
    .filter((id, index, self) => self.indexOf(id) === index)
  const teamTournaments = tournaments.filter(t => teamTournamentIds.includes(t.id))
  
  const teamMatches = matches.filter(m => {
    const team1Id = m.team1Id || m.team1_id
    const team2Id = m.team2Id || m.team2_id
    return team1Id === team.id || team2Id === team.id
  })
  const upcomingMatches = teamMatches.filter(m => m.status === 'scheduled').slice(0, 5)
  const completedMatches = teamMatches.filter(m => m.status === 'completed').slice(0, 5)

  return (
    <div className="space-y-6">
      <Link
        to="/teams"
        className="inline-flex items-center text-primary-600 hover:text-primary-700"
      >
        <FiArrowLeft className="mr-2" />
        Quay lại
      </Link>

      {/* Team Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between">
          <div className="flex items-center space-x-6 mb-4 md:mb-0">
            <div className="text-8xl">{team.logo}</div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{team.name}</h1>
              <div className="flex items-center space-x-4 text-gray-600">
                <div>
                  <span className="font-medium">Thắng:</span> <span className="text-green-600 font-semibold">{team.wins}</span>
                </div>
                <div>
                  <span className="font-medium">Hòa:</span> <span className="text-yellow-600 font-semibold">{team.draws}</span>
                </div>
                <div>
                  <span className="font-medium">Thua:</span> <span className="text-red-600 font-semibold">{team.losses}</span>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsTeamModalOpen(true)}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <FiEdit className="mr-2" />
            Sửa thông tin
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Players Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <FiUsers className="mr-2" />
              Thành viên ({teamPlayers.length})
            </h2>
            <button
              onClick={() => setIsPlayerModalOpen(true)}
              className="flex items-center px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
            >
              <FiPlus className="mr-2" />
              Thêm thành viên
            </button>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {teamPlayers.length > 0 ? (
              teamPlayers.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-gray-900">
                      #{player.number} - {player.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      {player.position} • {player.age} tuổi
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Chưa có thành viên</p>
            )}
          </div>
        </div>

        {/* Tournaments Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
            <FiAward className="mr-2" />
            Giải đấu tham gia ({teamTournaments.length})
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {teamTournaments.length > 0 ? (
              teamTournaments.map((tournament) => (
                <Link
                  key={tournament.id}
                  to={`/tournaments/${tournament.id}`}
                  className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="font-semibold text-gray-900">{tournament.name}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    {tournament.sport} • {format(new Date(tournament.startDate), 'dd/MM/yyyy')} - {format(new Date(tournament.endDate), 'dd/MM/yyyy')}
                  </div>
                  <span className={`
                    inline-block mt-2 px-2 py-1 rounded text-xs font-medium
                    ${tournament.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                    ${tournament.status === 'upcoming' ? 'bg-yellow-100 text-yellow-800' : ''}
                    ${tournament.status === 'completed' ? 'bg-gray-100 text-gray-800' : ''}
                  `}>
                    {tournament.status === 'active' ? 'Đang diễn ra' : ''}
                    {tournament.status === 'upcoming' ? 'Sắp tới' : ''}
                    {tournament.status === 'completed' ? 'Đã kết thúc' : ''}
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Chưa tham gia giải đấu nào</p>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Matches */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <FiCalendar className="mr-2" />
          Trận đấu sắp tới
        </h2>
        <div className="space-y-3">
          {upcomingMatches.length > 0 ? (
            upcomingMatches.map((match) => {
              const team1Id = match.team1Id || match.team1_id
              const team2Id = match.team2Id || match.team2_id
              const tournamentId = match.tournamentId || match.tournament_id
              const opponent = teams.find(t => t.id === (team1Id === team.id ? team2Id : team1Id))
              const tournament = tournaments.find(t => t.id === tournamentId)
              return (
                <Link
                  key={match.id}
                  to="/matches"
                  className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className="text-2xl">{team.logo}</span>
                      <span className="text-gray-400">VS</span>
                      <span className="text-2xl">{opponent?.logo || '⚽'}</span>
                      <div>
                        <div className="font-medium text-gray-900">{opponent?.name || 'Đội đối thủ'}</div>
                        <div className="text-sm text-gray-600">{tournament?.name}</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      {format(new Date(match.date), 'dd/MM/yyyy')} {match.time && `- ${match.time}`}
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

      {/* Recent Matches */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Trận đấu gần đây</h2>
        <div className="space-y-3">
          {completedMatches.length > 0 ? (
            completedMatches.map((match) => {
              const team1Id = match.team1Id || match.team1_id
              const team2Id = match.team2Id || match.team2_id
              const opponent = teams.find(t => t.id === (team1Id === team.id ? team2Id : team1Id))
              const isHome = team1Id === team.id
              const teamScore = isHome ? (match.score1 || 0) : (match.score2 || 0)
              const opponentScore = isHome ? (match.score2 || 0) : (match.score1 || 0)
              return (
                <div
                  key={match.id}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className="text-2xl">{team.logo}</span>
                      <div className="text-2xl font-bold text-primary-600">{teamScore || 0}</div>
                      <span className="text-gray-400">-</span>
                      <div className="text-2xl font-bold text-primary-600">{opponentScore || 0}</div>
                      <span className="text-2xl">{opponent?.logo || '⚽'}</span>
                      <div className="font-medium text-gray-900">{opponent?.name || 'Đội đối thủ'}</div>
                    </div>
                    <div className="text-sm text-gray-600">
                      {format(new Date(match.date), 'dd/MM/yyyy')}
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <p className="text-gray-500 text-center py-4">Chưa có trận đấu nào</p>
          )}
        </div>
      </div>

      {isPlayerModalOpen && (
        <PlayerModal
          team={team}
          onClose={() => setIsPlayerModalOpen(false)}
        />
      )}

      {isTeamModalOpen && (
        <TeamModal
          team={team}
          onClose={() => setIsTeamModalOpen(false)}
        />
      )}
    </div>
  )
}

export default TeamDetail

