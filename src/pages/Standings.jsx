import { useTournament } from '../context/TournamentContext'
import { useState } from 'react'
import StandingsTable from '../components/StandingsTable'

const Standings = () => {
  const { tournaments, teams, matches } = useTournament()
  const [selectedTournament, setSelectedTournament] = useState(null)

  const tournamentOptions = tournaments.filter(t => t.status === 'active' || t.status === 'completed')

  const selectedTournamentData = selectedTournament
    ? tournaments.find(t => t.id === selectedTournament)
    : null

  const tournamentTeams = selectedTournamentData
    ? teams.filter(t => selectedTournamentData.teams.includes(t.id))
    : teams

  const tournamentMatches = selectedTournamentData
    ? matches.filter(m => m.tournamentId === selectedTournamentData.id)
    : matches

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Bảng xếp hạng</h1>
        <p className="text-gray-600 mt-2">Xem thứ hạng các đội trong giải đấu</p>
      </div>

      {/* Tournament Selector */}
      {tournamentOptions.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chọn giải đấu:
          </label>
          <select
            value={selectedTournament || ''}
            onChange={(e) => setSelectedTournament(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="">Tất cả các giải đấu</option>
            {tournamentOptions.map((tournament) => (
              <option key={tournament.id} value={tournament.id}>
                {tournament.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Standings Table */}
      <div className="bg-white rounded-lg shadow-md p-6 overflow-x-auto">
        {selectedTournamentData && (
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {selectedTournamentData.name}
          </h2>
        )}
        <StandingsTable teams={tournamentTeams} matches={tournamentMatches} />
      </div>
    </div>
  )
}

export default Standings







