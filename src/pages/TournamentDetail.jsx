import { useParams, Link } from 'react-router-dom'
import { useTournament } from '../context/TournamentContext'
import { FiArrowLeft, FiUsers, FiCalendar, FiMapPin } from 'react-icons/fi'
import { format } from 'date-fns'
import { useState, useEffect } from 'react'
import StandingsTable from '../components/StandingsTable'
import MatchList from '../components/MatchList'
import { tournamentsAPI } from '../services/api'

const TournamentDetail = () => {
  const { id } = useParams()
  const { tournaments, teams, matches } = useTournament()
  const [tournamentTeams, setTournamentTeams] = useState([])
  const tournament = tournaments.find(t => t.id === parseInt(id))

  useEffect(() => {
    if (tournament && id) {
      loadTournamentTeams()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tournament, id])

  const loadTournamentTeams = async () => {
    try {
      const teamsData = await tournamentsAPI.getTeams(parseInt(id))
      setTournamentTeams(teamsData)
    } catch (error) {
      console.error('Error loading tournament teams:', error)
      // Fallback: get teams from matches
      const teamIds = matches
        .filter(m => m.tournamentId === parseInt(id))
        .flatMap(m => [m.team1Id, m.team2Id])
        .filter((tid, index, self) => self.indexOf(tid) === index)
      setTournamentTeams(teams.filter(t => teamIds.includes(t.id)))
    }
  }

  if (!tournament) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Không tìm thấy giải đấu</p>
        <Link to="/tournaments" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
          Quay lại danh sách
        </Link>
      </div>
    )
  }
  const tournamentMatches = matches.filter(m => {
    const tournamentId = m.tournamentId || m.tournament_id
    return tournamentId === tournament.id
  })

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
      <span className={`px-4 py-2 rounded-full text-sm font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <Link
        to="/tournaments"
        className="inline-flex items-center text-primary-600 hover:text-primary-700"
      >
        <FiArrowLeft className="mr-2" />
        Quay lại
      </Link>

      {/* Tournament Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{tournament.name}</h1>
            <p className="text-gray-600 text-lg mb-4">{tournament.sport}</p>
            {getStatusBadge(tournament.status)}
          </div>
        </div>

        {tournament.description && (
          <p className="text-gray-700 mb-6">{tournament.description}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center text-gray-600">
            <FiCalendar className="mr-3" size={20} />
            <div>
              <p className="text-sm text-gray-500">Ngày bắt đầu</p>
              <p className="font-medium">{format(new Date(tournament.startDate), 'dd/MM/yyyy')}</p>
            </div>
          </div>
          <div className="flex items-center text-gray-600">
            <FiCalendar className="mr-3" size={20} />
            <div>
              <p className="text-sm text-gray-500">Ngày kết thúc</p>
              <p className="font-medium">{format(new Date(tournament.endDate), 'dd/MM/yyyy')}</p>
            </div>
          </div>
          <div className="flex items-center text-gray-600">
            <FiUsers className="mr-3" size={20} />
            <div>
              <p className="text-sm text-gray-500">Số đội tham gia</p>
              <p className="font-medium">{tournamentTeams.length} đội</p>
            </div>
          </div>
        </div>
      </div>

      {/* Teams */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Các đội tham gia</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {tournamentTeams.map((team) => (
            <Link
              key={team.id}
              to={`/teams/${team.id}`}
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center"
            >
              <div className="text-4xl mb-2">{team.logo}</div>
              <div className="font-medium text-gray-900">{team.name}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Standings */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Bảng xếp hạng</h2>
        <StandingsTable teams={tournamentTeams} matches={tournamentMatches} />
      </div>

      {/* Matches */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Lịch thi đấu</h2>
        <MatchList matches={tournamentMatches} teams={teams} />
      </div>
    </div>
  )
}

export default TournamentDetail



