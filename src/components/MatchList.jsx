import { Link } from 'react-router-dom'
import { format } from 'date-fns'

const MatchList = ({ matches, teams }) => {
  const sortedMatches = [...matches].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time || '00:00'}`)
    const dateB = new Date(`${b.date}T${b.time || '00:00'}`)
    return dateB - dateA
  })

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

  if (sortedMatches.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Chưa có trận đấu nào
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {sortedMatches.map((match) => {
        const team1Id = match.team1Id || match.team1_id
        const team2Id = match.team2Id || match.team2_id
        const team1 = teams.find(t => t.id === team1Id)
        const team2 = teams.find(t => t.id === team2Id)

        return (
          <Link
            key={match.id}
            to="/matches"
            className="block border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-gray-500">
                {format(new Date(match.date), 'dd/MM/yyyy')}
                {match.time && ` - ${match.time}`}
              </div>
              {getStatusBadge(match.status)}
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3 flex-1">
                <div className="text-3xl">{team1?.logo || '⚽'}</div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900">{team1?.name || 'Đội 1'}</div>
                  {match.status === 'completed' && (
                    <div className="text-xl font-bold text-primary-600 mt-1">{match.score1 || 0}</div>
                  )}
                </div>
              </div>

              <div className="text-gray-400 font-medium">VS</div>

              <div className="flex items-center space-x-3 flex-1">
                <div className="flex-1 text-right">
                  <div className="font-semibold text-gray-900">{team2?.name || 'Đội 2'}</div>
                  {match.status === 'completed' && (
                    <div className="text-xl font-bold text-primary-600 mt-1">{match.score2 || 0}</div>
                  )}
                </div>
                <div className="text-3xl">{team2?.logo || '⚽'}</div>
              </div>
            </div>

            {match.venue && (
              <div className="mt-3 text-sm text-gray-600">
                📍 {match.venue}
              </div>
            )}
          </Link>
        )
      })}
    </div>
  )
}

export default MatchList


