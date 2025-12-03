import { createContext, useContext, useState, useEffect } from 'react'
import { tournamentsAPI, teamsAPI, refereesAPI, playersAPI, matchesAPI } from '../services/api'

const TournamentContext = createContext()

export const useTournament = () => {
  const context = useContext(TournamentContext)
  if (!context) {
    throw new Error('useTournament must be used within TournamentProvider')
  }
  return context
}

export const TournamentProvider = ({ children }) => {
  const [tournaments, setTournaments] = useState([])
  const [teams, setTeams] = useState([])
  const [referees, setReferees] = useState([])
  const [players, setPlayers] = useState([])
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load data from API on mount
  useEffect(() => {
    loadAllData()
  }, [])

  const loadAllData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const [tournamentsData, teamsData, refereesData, playersData, matchesData] = await Promise.all([
        tournamentsAPI.getAll(),
        teamsAPI.getAll(),
        refereesAPI.getAll(),
        playersAPI.getAll(),
        matchesAPI.getAll(),
      ])

      setTournaments(tournamentsData)
      setTeams(teamsData)
      setReferees(refereesData)
      setPlayers(playersData)
      setMatches(matchesData)
    } catch (err) {
      console.error('Error loading data:', err)
      setError(err.message)
      // Fallback to empty arrays if API fails
      setTournaments([])
      setTeams([])
      setReferees([])
      setPlayers([])
      setMatches([])
    } finally {
      setLoading(false)
    }
  }

  // Tournaments
  const addTournament = async (tournament) => {
    try {
      const newTournament = await tournamentsAPI.create(tournament)
      setTournaments([...tournaments, newTournament])
      return newTournament
    } catch (err) {
      console.error('Error adding tournament:', err)
      throw err
    }
  }

  const updateTournament = async (id, updates) => {
    try {
      const updated = await tournamentsAPI.update(id, updates)
      setTournaments(tournaments.map(t => t.id === id ? updated : t))
      return updated
    } catch (err) {
      console.error('Error updating tournament:', err)
      throw err
    }
  }

  const deleteTournament = async (id) => {
    try {
      await tournamentsAPI.delete(id)
      setTournaments(tournaments.filter(t => t.id !== id))
      setMatches(matches.filter(m => m.tournamentId !== id))
    } catch (err) {
      console.error('Error deleting tournament:', err)
      throw err
    }
  }

  // Teams
  const addTeam = async (team) => {
    try {
      const newTeam = await teamsAPI.create(team)
      setTeams([...teams, newTeam])
      return newTeam
    } catch (err) {
      console.error('Error adding team:', err)
      throw err
    }
  }

  const updateTeam = async (id, updates) => {
    try {
      const updated = await teamsAPI.update(id, updates)
      setTeams(teams.map(t => t.id === id ? updated : t))
      return updated
    } catch (err) {
      console.error('Error updating team:', err)
      throw err
    }
  }

  const deleteTeam = async (id) => {
    try {
      await teamsAPI.delete(id)
      setTeams(teams.filter(t => t.id !== id))
    } catch (err) {
      console.error('Error deleting team:', err)
      throw err
    }
  }

  // Referees
  const addReferee = async (referee) => {
    try {
      const newReferee = await refereesAPI.create(referee)
      setReferees([...referees, newReferee])
      return newReferee
    } catch (err) {
      console.error('Error adding referee:', err)
      throw err
    }
  }

  const updateReferee = async (id, updates) => {
    try {
      const updated = await refereesAPI.update(id, updates)
      setReferees(referees.map(r => r.id === id ? updated : r))
      return updated
    } catch (err) {
      console.error('Error updating referee:', err)
      throw err
    }
  }

  const deleteReferee = async (id) => {
    try {
      await refereesAPI.delete(id)
      setReferees(referees.filter(r => r.id !== id))
    } catch (err) {
      console.error('Error deleting referee:', err)
      throw err
    }
  }

  // Players
  const addPlayer = async (player) => {
    try {
      const newPlayer = await playersAPI.create(player)
      setPlayers([...players, newPlayer])
      return newPlayer
    } catch (err) {
      console.error('Error adding player:', err)
      throw err
    }
  }

  const updatePlayer = async (id, updates) => {
    try {
      const updated = await playersAPI.update(id, updates)
      setPlayers(players.map(p => p.id === id ? updated : p))
      return updated
    } catch (err) {
      console.error('Error updating player:', err)
      throw err
    }
  }

  const deletePlayer = async (id) => {
    try {
      await playersAPI.delete(id)
      setPlayers(players.filter(p => p.id !== id))
    } catch (err) {
      console.error('Error deleting player:', err)
      throw err
    }
  }

  // Matches
  const addMatch = async (match) => {
    try {
      const newMatch = await matchesAPI.create(match)
      setMatches([...matches, newMatch])
      // Reload teams to get updated stats
      const updatedTeams = await teamsAPI.getAll()
      setTeams(updatedTeams)
      return newMatch
    } catch (err) {
      console.error('Error adding match:', err)
      throw err
    }
  }

  const updateMatch = async (id, updates) => {
    try {
      const updated = await matchesAPI.update(id, updates)
      setMatches(matches.map(m => m.id === id ? updated : m))
      // Reload teams to get updated stats
      const updatedTeams = await teamsAPI.getAll()
      setTeams(updatedTeams)
      return updated
    } catch (err) {
      console.error('Error updating match:', err)
      throw err
    }
  }

  const deleteMatch = async (id) => {
    try {
      await matchesAPI.delete(id)
      setMatches(matches.filter(m => m.id !== id))
    } catch (err) {
      console.error('Error deleting match:', err)
      throw err
    }
  }

  const value = {
    tournaments,
    teams,
    matches,
    referees,
    players,
    loading,
    error,
    addTournament,
    updateTournament,
    deleteTournament,
    addTeam,
    updateTeam,
    deleteTeam,
    addMatch,
    updateMatch,
    deleteMatch,
    addReferee,
    updateReferee,
    deleteReferee,
    addPlayer,
    updatePlayer,
    deletePlayer,
    refreshData: loadAllData,
  }

  return (
    <TournamentContext.Provider value={value}>
      {children}
    </TournamentContext.Provider>
  )
}
