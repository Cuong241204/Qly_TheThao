import { useState, useEffect } from 'react'
import { useTournament } from '../context/TournamentContext'
import { FiX } from 'react-icons/fi'

const TeamModal = ({ team, onClose }) => {
  const { addTeam, updateTeam } = useTournament()
  const [formData, setFormData] = useState({
    name: '',
    logo: '⚽'
  })

  useEffect(() => {
    if (team) {
      setFormData({
        name: team.name || '',
        logo: team.logo || '⚽'
      })
    }
  }, [team])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (team) {
        await updateTeam(team.id, formData)
      } else {
        await addTeam(formData)
      }
      onClose()
    } catch (error) {
      alert('Có lỗi xảy ra: ' + error.message)
    }
  }

  const emojis = ['⚽', '🏀', '🏐', '🏸', '🎾', '⭐', '☀️', '⚡', '🦁', '🦅', '🐯', '🐉', '🐅', '🔥', '💎', '🌟']

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {team ? 'Sửa đội' : 'Thêm đội mới'}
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
              Tên đội *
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Logo (Emoji)
            </label>
            <div className="grid grid-cols-8 gap-2 mb-3">
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setFormData({ ...formData, logo: emoji })}
                  className={`
                    text-2xl p-2 rounded-lg border-2 transition-colors
                    ${formData.logo === emoji 
                      ? 'border-primary-600 bg-primary-50' 
                      : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  {emoji}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={formData.logo}
              onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
              placeholder="Hoặc nhập emoji trực tiếp"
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
              {team ? 'Cập nhật' : 'Thêm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TeamModal


