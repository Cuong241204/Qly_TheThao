import { useMemo } from 'react'

const StandingsTable = ({ teams, matches }) => {
  const standings = useMemo(() => {
    const teamStats = teams.map(team => ({
      id: team.id,
      name: team.name,
      logo: team.logo,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0
    }))

    matches
      .filter(m => m.status === 'completed' && m.score1 !== undefined && m.score2 !== undefined)
      .forEach(match => {
        const team1Id = match.team1Id || match.team1_id
        const team2Id = match.team2Id || match.team2_id
        const team1 = teamStats.find(t => t.id === team1Id)
        const team2 = teamStats.find(t => t.id === team2Id)

        if (team1 && team2) {
          const score1 = match.score1 || 0
          const score2 = match.score2 || 0
          
          team1.played++
          team2.played++
          team1.goalsFor += score1
          team1.goalsAgainst += score2
          team2.goalsFor += score2
          team2.goalsAgainst += score1

          if (score1 > score2) {
            team1.wins++
            team2.losses++
            team1.points += 3
          } else if (score1 < score2) {
            team1.losses++
            team2.wins++
            team2.points += 3
          } else {
            team1.draws++
            team2.draws++
            team1.points += 1
            team2.points += 1
          }
        }
      })

    return teamStats
      .filter(team => team.played > 0 || teams.some(t => t.id === team.id))
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points
        const goalDiffA = a.goalsFor - a.goalsAgainst
        const goalDiffB = b.goalsFor - b.goalsAgainst
        if (goalDiffB !== goalDiffA) return goalDiffB - goalDiffA
        return b.goalsFor - a.goalsFor
      })
  }, [teams, matches])

  if (standings.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Chưa có dữ liệu xếp hạng. Vui lòng thêm các trận đấu đã hoàn thành.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 border-b">
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vị trí</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Đội</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Trận</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Thắng</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Hòa</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Thua</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Bàn thắng</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Bàn thua</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Hiệu số</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Điểm</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {standings.map((team, index) => {
            const goalDifference = team.goalsFor - team.goalsAgainst
            return (
              <tr
                key={team.id}
                className={`
                  hover:bg-gray-50 transition-colors
                  ${index < 3 ? 'bg-primary-50' : ''}
                `}
              >
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {index + 1}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">{team.logo}</span>
                    <span className="text-sm font-medium text-gray-900">{team.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-center text-gray-700">{team.played}</td>
                <td className="px-4 py-3 text-sm text-center text-green-600 font-medium">{team.wins}</td>
                <td className="px-4 py-3 text-sm text-center text-yellow-600 font-medium">{team.draws}</td>
                <td className="px-4 py-3 text-sm text-center text-red-600 font-medium">{team.losses}</td>
                <td className="px-4 py-3 text-sm text-center text-gray-700">{team.goalsFor}</td>
                <td className="px-4 py-3 text-sm text-center text-gray-700">{team.goalsAgainst}</td>
                <td className={`px-4 py-3 text-sm text-center font-medium ${
                  goalDifference > 0 ? 'text-green-600' : goalDifference < 0 ? 'text-red-600' : 'text-gray-700'
                }`}>
                  {goalDifference > 0 ? '+' : ''}{goalDifference}
                </td>
                <td className="px-4 py-3 text-sm text-center font-bold text-primary-600">{team.points}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default StandingsTable


