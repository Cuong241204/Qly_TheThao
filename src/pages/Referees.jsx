import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTournament } from '../context/TournamentContext'
import { FiPlus, FiEdit, FiTrash2, FiPhone, FiMail, FiEye } from 'react-icons/fi'
import RefereeModal from '../components/RefereeModal'

const Referees = () => {
  const { referees, deleteReferee, matches } = useTournament()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingReferee, setEditingReferee] = useState(null)
  const [filter, setFilter] = useState('all')

  const filteredReferees = referees.filter(r => {
    if (filter === 'all') return true
    return r.status === filter
  })

  const handleEdit = (referee) => {
    setEditingReferee(referee)
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    // Find referee to show name in confirmation
    const referee = referees.find(r => r.id === id)
    if (!referee) return
    
    // Count matches assigned to this referee
    const assignedMatches = matches.filter(m => {
      const refereeId = m.refereeId || m.referee_id
      return refereeId === id
    })
    
    const confirmMessage = assignedMatches.length > 0
      ? `Bạn có chắc chắn muốn xóa trọng tài "${referee.name}"?\n\n⚠️ Cảnh báo: Trọng tài đang được gán cho ${assignedMatches.length} trận đấu. Các trận đấu sẽ không còn trọng tài.\n\nHành động này không thể hoàn tác!`
      : `Bạn có chắc chắn muốn xóa trọng tài "${referee.name}"?\n\nHành động này không thể hoàn tác!`
    
    if (window.confirm(confirmMessage)) {
      try {
        await deleteReferee(id)
        alert('✅ Đã xóa trọng tài khỏi database!')
      } catch (error) {
        alert('❌ Có lỗi xảy ra: ' + error.message)
      }
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingReferee(null)
  }

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800'
    }
    const labels = {
      active: 'Đang hoạt động',
      inactive: 'Ngừng hoạt động'
    }
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý trọng tài</h1>
          <p className="text-gray-600 mt-2">Danh sách tất cả các trọng tài</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="mt-4 sm:mt-0 flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <FiPlus className="mr-2" />
          Thêm trọng tài
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Tất cả
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'active' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Đang hoạt động
          </button>
          <button
            onClick={() => setFilter('inactive')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'inactive' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Ngừng hoạt động
          </button>
        </div>
      </div>

      {/* Referees Grid */}
      {filteredReferees.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReferees.map((referee) => (
            <div key={referee.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <Link to={`/referees/${referee.id}`}>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 hover:text-primary-600 transition-colors">{referee.name}</h3>
                  </Link>
                  {getStatusBadge(referee.status)}
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center text-gray-600">
                  <FiPhone className="mr-3" size={18} />
                  <span className="text-sm">{referee.phone}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <FiMail className="mr-3" size={18} />
                  <span className="text-sm">{referee.email}</span>
                </div>
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Kinh nghiệm:</span> {referee.experience}
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-4 border-t">
                <Link
                  to={`/referees/${referee.id}`}
                  className="flex-1 flex items-center justify-center px-3 py-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
                >
                  <FiEye className="mr-2" />
                  Chi tiết
                </Link>
                <button
                  onClick={() => handleEdit(referee)}
                  className="flex-1 flex items-center justify-center px-3 py-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors"
                >
                  <FiEdit className="mr-2" />
                  Sửa
                </button>
                <button
                  onClick={() => handleDelete(referee.id)}
                  className="flex-1 flex items-center justify-center px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <FiTrash2 className="mr-2" />
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">Chưa có trọng tài nào</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Thêm trọng tài đầu tiên
          </button>
        </div>
      )}

      {isModalOpen && (
        <RefereeModal
          referee={editingReferee}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

export default Referees


