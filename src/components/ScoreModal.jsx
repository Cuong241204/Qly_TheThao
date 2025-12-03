import { useState, useEffect } from 'react'
import { useTournament } from '../context/TournamentContext'
import { FiX } from 'react-icons/fi'

const ScoreModal = ({ match, onClose }) => {
  const { updateMatch, teams } = useTournament()
  const [formData, setFormData] = useState({
    score1: '',
    score2: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (match) {
      setFormData({
        score1: match.score1 !== undefined ? match.score1 : '',
        score2: match.score2 !== undefined ? match.score2 : ''
      })
    }
  }, [match])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.score1 === '' || formData.score2 === '') {
      alert('Vui lòng nhập đầy đủ tỷ số cho cả hai đội')
      return
    }

    const score1 = parseInt(formData.score1)
    const score2 = parseInt(formData.score2)

    if (isNaN(score1) || isNaN(score2) || score1 < 0 || score2 < 0) {
      alert('Tỷ số phải là số nguyên dương')
      return
    }

    setIsSubmitting(true)
    try {
      const matchData = {
        ...match,
        status: 'completed',
        score1: score1,
        score2: score2
      }
      
      await updateMatch(match.id, matchData)
      onClose()
    } catch (error) {
      alert('Có lỗi xảy ra: ' + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const team1Id = match?.team1Id || match?.team1_id
  const team2Id = match?.team2Id || match?.team2_id
  const team1 = teams.find(t => t.id === team1Id)
  const team2 = teams.find(t => t.id === team2Id)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            Nhập kết quả trận đấu
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={isSubmitting}
          >
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Team 1 */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="text-2xl">{team1?.logo || '⚽'}</div>
              <div className="font-semibold text-gray-900">{team1?.name || 'Đội 1'}</div>
            </div>
            <input
              type="number"
              required
              min="0"
              value={formData.score1}
              onChange={(e) => setFormData({ ...formData, score1: e.target.value })}
              placeholder="Nhập tỷ số"
              className="w-full px-4 py-3 text-2xl font-bold text-center border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              disabled={isSubmitting}
            />
          </div>

          {/* VS */}
          <div className="text-center text-gray-400 font-medium text-xl">VS</div>

          {/* Team 2 */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="text-2xl">{team2?.logo || '⚽'}</div>
              <div className="font-semibold text-gray-900">{team2?.name || 'Đội 2'}</div>
            </div>
            <input
              type="number"
              required
              min="0"
              value={formData.score2}
              onChange={(e) => setFormData({ ...formData, score2: e.target.value })}
              placeholder="Nhập tỷ số"
              className="w-full px-4 py-3 text-2xl font-bold text-center border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu kết quả'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ScoreModal


