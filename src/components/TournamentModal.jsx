import { useState, useEffect } from 'react'
import { useTournament } from '../context/TournamentContext'
import { FiX } from 'react-icons/fi'

const TournamentModal = ({ tournament, onClose }) => {
  const { addTournament, updateTournament, teams } = useTournament()
  const [formData, setFormData] = useState({
    name: '',
    sport: 'Bóng đá',
    startDate: '',
    endDate: '',
    status: 'upcoming',
    description: '',
    teams: []
  })

  useEffect(() => {
    if (tournament) {
      setFormData({
        name: tournament.name || '',
        sport: tournament.sport || 'Bóng đá',
        startDate: tournament.startDate || '',
        endDate: tournament.endDate || '',
        status: tournament.status || 'upcoming',
        description: tournament.description || '',
        teams: tournament.teams || []
      })
    }
  }, [tournament])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (tournament) {
        await updateTournament(tournament.id, formData)
      } else {
        await addTournament(formData)
      }
      onClose()
    } catch (error) {
      alert('Có lỗi xảy ra: ' + error.message)
    }
  }

  const handleTeamToggle = (teamId) => {
    setFormData(prev => ({
      ...prev,
      teams: prev.teams && prev.teams.includes(teamId)
        ? prev.teams.filter(id => id !== teamId)
        : [...(prev.teams || []), teamId]
    }))
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {tournament ? 'Sửa giải đấu' : 'Thêm giải đấu mới'}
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
              Tên giải đấu *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Môn thể thao *
            </label>
            <select
              required
              value={formData.sport}
              onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="Bóng đá">⚽ Bóng đá</option>
              <option value="Bóng rổ">🏀 Bóng rổ</option>
              <option value="Bóng chuyền">🏐 Bóng chuyền</option>
              <option value="Pickleball">🏓 Pickleball</option>
              <option value="Cầu lông">🏸 Cầu lông</option>
              <option value="Tennis">🎾 Tennis</option>
              <option value="Bóng bàn">🏓 Bóng bàn</option>
              <option value="Bóng ném">🤾 Bóng ném</option>
              <option value="Bóng nước">🤽 Bóng nước</option>
              <option value="Bóng chày">⚾ Bóng chày</option>
              <option value="Khúc côn cầu">🏒 Khúc côn cầu</option>
              <option value="Khác">Khác</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ngày bắt đầu *
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ngày kết thúc *
              </label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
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
              <option value="upcoming">Sắp tới</option>
              <option value="active">Đang diễn ra</option>
              <option value="completed">Đã kết thúc</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mô tả
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chọn các đội tham gia
            </label>
            <div className="border border-gray-300 rounded-lg p-4 max-h-48 overflow-y-auto">
              {teams.length > 0 ? (
                <div className="space-y-2">
                  {teams.map((team) => (
                    <label
                      key={team.id}
                      className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={formData.teams.includes(team.id)}
                        onChange={() => handleTeamToggle(team.id)}
                        className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <span className="text-lg mr-2">{team.logo}</span>
                      <span className="text-gray-900">{team.name}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Chưa có đội nào. Vui lòng thêm đội trước.</p>
              )}
            </div>
          </div>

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
              {tournament ? 'Cập nhật' : 'Thêm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TournamentModal


