import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTournament } from '../context/TournamentContext'
import { FiPlus, FiEdit, FiTrash2, FiUsers, FiX, FiEye } from 'react-icons/fi'
import TeamModal from '../components/TeamModal'
import PlayerModal from '../components/PlayerModal'

const Teams = () => {
  const { teams, players, deleteTeam } = useTournament()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTeam, setEditingTeam] = useState(null)
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false)
  const [editingPlayer, setEditingPlayer] = useState(null)
  const [selectedTeam, setSelectedTeam] = useState(null)

  const handleEdit = (team) => {
    setEditingTeam(team)
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa đội này?')) {
      try {
        await deleteTeam(id)
      } catch (error) {
        alert('Có lỗi xảy ra: ' + error.message)
      }
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingTeam(null)
  }

  const handleAddPlayer = (team) => {
    setSelectedTeam(team)
    setEditingPlayer(null)
    setIsPlayerModalOpen(true)
  }

  const handleEditPlayer = (player) => {
    setEditingPlayer(player)
    setSelectedTeam(teams.find(t => t.id === player.teamId))
    setIsPlayerModalOpen(true)
  }

  const handleClosePlayerModal = () => {
    setIsPlayerModalOpen(false)
    setEditingPlayer(null)
    setSelectedTeam(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý đội bóng</h1>
          <p className="text-gray-600 mt-2">Danh sách tất cả các đội tham gia</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="mt-4 sm:mt-0 flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <FiPlus className="mr-2" />
          Thêm đội
        </button>
      </div>

      {teams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              teamPlayers={players.filter(p => p.teamId === team.id)}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAddPlayer={handleAddPlayer}
              onEditPlayer={handleEditPlayer}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">Chưa có đội nào</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Thêm đội đầu tiên
          </button>
        </div>
      )}

      {isModalOpen && (
        <TeamModal
          team={editingTeam}
          onClose={handleCloseModal}
        />
      )}

      {isPlayerModalOpen && (
        <PlayerModal
          player={editingPlayer}
          team={selectedTeam}
          onClose={handleClosePlayerModal}
        />
      )}
    </div>
  )
}

const TeamCard = ({ team, teamPlayers, onEdit, onDelete, onAddPlayer, onEditPlayer }) => {
  const { deletePlayer } = useTournament()
  const [showPlayers, setShowPlayers] = useState(false)

  const handleDeletePlayer = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa cầu thủ này?')) {
      deletePlayer(id)
    }
  }

  return (
      <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
        <div className="text-center mb-4">
          <div className="text-6xl mb-3">{team.logo}</div>
          <Link to={`/teams/${team.id}`} className="block">
            <h3 className="text-xl font-bold text-gray-900 hover:text-primary-600 transition-colors">{team.name}</h3>
          </Link>
        </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Thắng:</span>
          <span className="font-semibold text-green-600">{team.wins}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Thua:</span>
          <span className="font-semibold text-red-600">{team.losses}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Hòa:</span>
          <span className="font-semibold text-yellow-600">{team.draws}</span>
        </div>
        <div className="pt-2 border-t">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Tổng trận:</span>
            <span className="font-bold text-gray-900">{team.wins + team.losses + team.draws}</span>
          </div>
        </div>
      </div>

      {/* Players Section */}
      <div className="mb-4">
        <button
          onClick={() => setShowPlayers(!showPlayers)}
          className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center">
            <FiUsers className="mr-2" />
            <span className="font-medium">Thành viên ({teamPlayers.length})</span>
          </div>
          <span>{showPlayers ? '▲' : '▼'}</span>
        </button>

        {showPlayers && (
          <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
            {teamPlayers.length > 0 ? (
              teamPlayers.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">
                      #{player.number} - {player.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      {player.position} • {player.age} tuổi
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onEditPlayer(player)}
                      className="p-1 text-yellow-600 hover:bg-yellow-50 rounded"
                    >
                      <FiEdit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeletePlayer(player.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-2">Chưa có thành viên</p>
            )}
            <button
              onClick={() => onAddPlayer(team)}
              className="w-full flex items-center justify-center px-3 py-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors text-sm font-medium"
            >
              <FiPlus className="mr-2" size={16} />
              Thêm thành viên
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2 pt-4 border-t">
        <Link
          to={`/teams/${team.id}`}
          className="flex-1 flex items-center justify-center px-3 py-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
        >
          <FiEye className="mr-2" />
          Chi tiết
        </Link>
        <button
          onClick={() => onEdit(team)}
          className="flex-1 flex items-center justify-center px-3 py-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors"
        >
          <FiEdit className="mr-2" />
          Sửa
        </button>
        <button
          onClick={() => onDelete(team.id)}
          className="flex-1 flex items-center justify-center px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
        >
          <FiTrash2 className="mr-2" />
          Xóa
        </button>
      </div>
    </div>
  )
}

export default Teams


