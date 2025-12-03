import { useState, useEffect } from 'react'
import { useTournament } from '../context/TournamentContext'
import { FiX } from 'react-icons/fi'

const MatchModal = ({ match, onClose }) => {
  const { addMatch, updateMatch, tournaments, teams, referees } = useTournament()
  const [formData, setFormData] = useState({
    tournamentId: '',
    team1Id: '',
    team2Id: '',
    date: '',
    time: '',
    venue: '',
    status: 'scheduled',
    score1: '',
    score2: '',
    refereeId: ''
  })

  useEffect(() => {
    if (match) {
      setFormData({
        tournamentId: match.tournamentId || '',
        team1Id: match.team1Id || '',
        team2Id: match.team2Id || '',
        date: match.date || '',
        time: match.time || '',
        venue: match.venue || '',
        status: match.status || 'scheduled',
        score1: match.score1 !== undefined ? match.score1 : '',
        score2: match.score2 !== undefined ? match.score2 : '',
        refereeId: match.refereeId || ''
      })
    }
  }, [match])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const matchData = {
        ...formData,
        score1: formData.status === 'completed' ? parseInt(formData.score1) || 0 : 0,
        score2: formData.status === 'completed' ? parseInt(formData.score2) || 0 : 0
      }
      
      if (match) {
        await updateMatch(match.id, matchData)
      } else {
        await addMatch(matchData)
      }
      onClose()
    } catch (error) {
      alert('Có lỗi xảy ra: ' + error.message)
    }
  }

  const selectedTournament = tournaments.find(t => t.id === parseInt(formData.tournamentId))
  const availableTeams = selectedTournament
    ? teams.filter(t => selectedTournament.teams.includes(t.id))
    : teams

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {match ? 'Sửa trận đấu' : 'Thêm trận đấu mới'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Giải đấu *
            </label>
            <select
              required
              value={formData.tournamentId}
              onChange={(e) => setFormData({ ...formData, tournamentId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Chọn giải đấu</option>
              {tournaments.map((tournament) => (
                <option key={tournament.id} value={tournament.id}>
                  {tournament.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Đội 1 *
              </label>
              <select
                required
                value={formData.team1Id}
                onChange={(e) => setFormData({ ...formData, team1Id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Chọn đội</option>
                {availableTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.logo} {team.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Đội 2 *
              </label>
              <select
                required
                value={formData.team2Id}
                onChange={(e) => setFormData({ ...formData, team2Id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Chọn đội</option>
                {availableTeams
                  .filter(team => team.id !== parseInt(formData.team1Id))
                  .map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.logo} {team.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ngày thi đấu *
              </label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Giờ thi đấu
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Địa điểm
            </label>
            <input
              type="text"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              placeholder="Tên sân vận động"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Trọng tài
            </label>
            <select
              value={formData.refereeId}
              onChange={(e) => setFormData({ ...formData, refereeId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Chọn trọng tài</option>
              {referees.filter(r => r.status === 'active').map((referee) => (
                <option key={referee.id} value={referee.id}>
                  {referee.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Trạng thái *
            </label>
            <select
              required
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="scheduled">Sắp diễn ra</option>
              <option value="completed">Đã hoàn thành</option>
              <option value="cancelled">Đã hủy</option>
            </select>
          </div>

          {formData.status === 'completed' && (
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tỷ số đội 1 *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.score1}
                  onChange={(e) => setFormData({ ...formData, score1: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tỷ số đội 2 *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.score2}
                  onChange={(e) => setFormData({ ...formData, score2: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              {match ? 'Cập nhật' : 'Thêm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MatchModal

