import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { TournamentProvider } from './context/TournamentContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Tournaments from './pages/Tournaments'
import TournamentDetail from './pages/TournamentDetail'
import Teams from './pages/Teams'
import Matches from './pages/Matches'
import Standings from './pages/Standings'
import Referees from './pages/Referees'
import TeamDetail from './pages/TeamDetail'
import RefereeDetail from './pages/RefereeDetail'

function App() {
  return (
    <TournamentProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tournaments" element={<Tournaments />} />
            <Route path="/tournaments/:id" element={<TournamentDetail />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/matches" element={<Matches />} />
            <Route path="/standings" element={<Standings />} />
            <Route path="/referees" element={<Referees />} />
            <Route path="/teams/:id" element={<TeamDetail />} />
            <Route path="/referees/:id" element={<RefereeDetail />} />
          </Routes>
        </Layout>
      </Router>
    </TournamentProvider>
  )
}

export default App


