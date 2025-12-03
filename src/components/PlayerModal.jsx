import { useState, useEffect } from 'react'
import { useTournament } from '../context/TournamentContext'
import { FiX } from 'react-icons/fi'

const PlayerModal = ({ player, team, onClose }) => {
  const { addPlayer, updatePlayer, teams } = useTournament()
  const [formData, setFormData] = useState({
    teamId: '',
    name: '',
    number: '',
    position: 'Tiền đạo',
    age: '',
    phone: ''
  })

  useEffect(() => {
    if (player) {
      setFormData({
        teamId: player.teamId || '',
        name: player.name || '',
        number: player.number || '',
        position: player.position || 'Tiền đạo',
        age: player.age || '',
        phone: player.phone || ''
      })
    } else if (team) {
      setFormData(prev => ({
        ...prev,
        teamId: team.id
      }))
    }
  }, [player, team])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const playerData = {
        ...formData,
        number: parseInt(formData.number) || 0,
        age: parseInt(formData.age) || 0
      }
      
      if (player) {
        await updatePlayer(player.id, playerData)
      } else {
        await addPlayer(playerData)
      }
      onClose()
    } catch (error) {
      alert('Có lỗi xảy ra: ' + error.message)
    }
  }

  const positions = [
    'Thủ môn',
    'Hậu vệ',
    'Trung vệ',
    'Tiền vệ',
    'Tiền vệ tấn công',
    'Tiền đạo',
    'Tiền đạo cánh'
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {player ? 'Sửa cầu thủ' : 'Thêm cầu thủ mới'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {!team && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Đội bóng *
              </label>
              <select
                required
                value={formData.teamId}
                onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Chọn đội</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.logo} {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên cầu thủ *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số áo *
              </label>
              <input
                type="number"
                required
                min="1"
                max="99"
                value={formData.number}
                onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tuổi *
              </label>
              <input
                type="number"
                required
                min="16"
                max="50"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vị trí *
            </label>
            <select
              required
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              {positions.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Số điện thoại
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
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
              {player ? 'Cập nhật' : 'Thêm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PlayerModal


