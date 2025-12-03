import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sports_tournament_db',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection
db.getConnection()
  .then(connection => {
    console.log('✅ Connected to MySQL database');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection error:', err);
  });

// ============================================
// TOURNAMENTS API
// ============================================

// Get all tournaments
app.get('/api/tournaments', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM tournaments ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tournament by ID
app.get('/api/tournaments/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM tournaments WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Tournament not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create tournament
app.post('/api/tournaments', async (req, res) => {
  try {
    const { name, sport, startDate, endDate, status, description } = req.body;
    const [result] = await db.execute(
      'INSERT INTO tournaments (name, sport, startDate, endDate, status, description) VALUES (?, ?, ?, ?, ?, ?)',
      [name, sport, startDate, endDate, status || 'upcoming', description || '']
    );
    
    // Get teams if provided
    if (req.body.teams && Array.isArray(req.body.teams)) {
      const tournamentId = result.insertId;
      for (const teamId of req.body.teams) {
        await db.execute(
          'INSERT INTO tournament_teams (tournamentId, teamId) VALUES (?, ?)',
          [tournamentId, teamId]
        );
      }
    }
    
    const [newTournament] = await db.execute('SELECT * FROM tournaments WHERE id = ?', [result.insertId]);
    res.status(201).json(newTournament[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update tournament
app.put('/api/tournaments/:id', async (req, res) => {
  try {
    const { name, sport, startDate, endDate, status, description, teams } = req.body;
    await db.execute(
      'UPDATE tournaments SET name = ?, sport = ?, startDate = ?, endDate = ?, status = ?, description = ? WHERE id = ?',
      [name, sport, startDate, endDate, status, description, req.params.id]
    );
    
    // Update teams if provided
    if (teams && Array.isArray(teams)) {
      await db.execute('DELETE FROM tournament_teams WHERE tournamentId = ?', [req.params.id]);
      for (const teamId of teams) {
        await db.execute(
          'INSERT INTO tournament_teams (tournamentId, teamId) VALUES (?, ?)',
          [req.params.id, teamId]
        );
      }
    }
    
    const [updated] = await db.execute('SELECT * FROM tournaments WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete tournament
app.delete('/api/tournaments/:id', async (req, res) => {
  try {
    // Get tournament info before deletion for response
    const [tournament] = await db.execute('SELECT * FROM tournaments WHERE id = ?', [req.params.id]);
    
    if (tournament.length === 0) {
      return res.status(404).json({ error: 'Tournament not found' });
    }
    
    // Count related data before deletion
    const [matchesCount] = await db.execute('SELECT COUNT(*) as count FROM matches WHERE tournamentId = ?', [req.params.id]);
    const [teamsCount] = await db.execute('SELECT COUNT(*) as count FROM tournament_teams WHERE tournamentId = ?', [req.params.id]);
    
    // Delete tournament (CASCADE will automatically delete related matches and tournament_teams)
    await db.execute('DELETE FROM tournaments WHERE id = ?', [req.params.id]);
    
    res.json({ 
      message: 'Tournament deleted successfully',
      deleted: {
        tournament: tournament[0],
        matches: matchesCount[0].count,
        tournamentTeams: teamsCount[0].count
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get teams for a tournament
app.get('/api/tournaments/:id/teams', async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT t.* FROM teams t 
       INNER JOIN tournament_teams tt ON t.id = tt.teamId 
       WHERE tt.tournamentId = ?`,
      [req.params.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// TEAMS API
// ============================================

app.get('/api/teams', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM teams ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/teams/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM teams WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Team not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/teams', async (req, res) => {
  try {
    const { name, logo } = req.body;
    const [result] = await db.execute(
      'INSERT INTO teams (name, logo, wins, losses, draws) VALUES (?, ?, 0, 0, 0)',
      [name, logo || '⚽']
    );
    const [newTeam] = await db.execute('SELECT * FROM teams WHERE id = ?', [result.insertId]);
    res.status(201).json(newTeam[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/teams/:id', async (req, res) => {
  try {
    const { name, logo, wins, losses, draws } = req.body;
    await db.execute(
      'UPDATE teams SET name = ?, logo = ?, wins = ?, losses = ?, draws = ? WHERE id = ?',
      [name, logo, wins || 0, losses || 0, draws || 0, req.params.id]
    );
    const [updated] = await db.execute('SELECT * FROM teams WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/teams/:id', async (req, res) => {
  try {
    await db.execute('DELETE FROM teams WHERE id = ?', [req.params.id]);
    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// REFEREES API
// ============================================

app.get('/api/referees', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM referees ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/referees/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM referees WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Referee not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/referees', async (req, res) => {
  try {
    const { name, phone, email, experience, status } = req.body;
    const [result] = await db.execute(
      'INSERT INTO referees (name, phone, email, experience, status) VALUES (?, ?, ?, ?, ?)',
      [name, phone, email, experience, status || 'active']
    );
    const [newReferee] = await db.execute('SELECT * FROM referees WHERE id = ?', [result.insertId]);
    res.status(201).json(newReferee[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/referees/:id', async (req, res) => {
  try {
    const { name, phone, email, experience, status } = req.body;
    await db.execute(
      'UPDATE referees SET name = ?, phone = ?, email = ?, experience = ?, status = ? WHERE id = ?',
      [name, phone, email, experience, status, req.params.id]
    );
    const [updated] = await db.execute('SELECT * FROM referees WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/referees/:id', async (req, res) => {
  try {
    // Get referee info before deletion
    const [referee] = await db.execute('SELECT * FROM referees WHERE id = ?', [req.params.id]);
    
    if (referee.length === 0) {
      return res.status(404).json({ error: 'Referee not found' });
    }
    
    // Count matches assigned to this referee
    const [matchesCount] = await db.execute('SELECT COUNT(*) as count FROM matches WHERE refereeId = ?', [req.params.id]);
    
    // Delete referee (ON DELETE SET NULL will set refereeId to NULL in matches)
    await db.execute('DELETE FROM referees WHERE id = ?', [req.params.id]);
    
    res.json({ 
      message: 'Referee deleted successfully',
      deleted: {
        referee: referee[0],
        matchesAffected: matchesCount[0].count
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// PLAYERS API
// ============================================

app.get('/api/players', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM players ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/players/team/:teamId', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM players WHERE teamId = ? ORDER BY number', [req.params.teamId]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/players', async (req, res) => {
  try {
    const { teamId, name, number, position, age, phone } = req.body;
    const [result] = await db.execute(
      'INSERT INTO players (teamId, name, number, position, age, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [teamId, name, number, position, age, phone]
    );
    const [newPlayer] = await db.execute('SELECT * FROM players WHERE id = ?', [result.insertId]);
    res.status(201).json(newPlayer[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/players/:id', async (req, res) => {
  try {
    const { teamId, name, number, position, age, phone } = req.body;
    await db.execute(
      'UPDATE players SET teamId = ?, name = ?, number = ?, position = ?, age = ?, phone = ? WHERE id = ?',
      [teamId, name, number, position, age, phone, req.params.id]
    );
    const [updated] = await db.execute('SELECT * FROM players WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/players/:id', async (req, res) => {
  try {
    await db.execute('DELETE FROM players WHERE id = ?', [req.params.id]);
    res.json({ message: 'Player deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// MATCHES API
// ============================================

app.get('/api/matches', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM matches ORDER BY date DESC, time DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/matches/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Match not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/matches', async (req, res) => {
  try {
    const { tournamentId, team1Id, team2Id, refereeId, date, time, venue, status, score1, score2 } = req.body;
    const [result] = await db.execute(
      'INSERT INTO matches (tournamentId, team1Id, team2Id, refereeId, date, time, venue, status, score1, score2) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [tournamentId, team1Id, team2Id, refereeId, date, time, venue, status || 'scheduled', score1 || 0, score2 || 0]
    );
    const [newMatch] = await db.execute('SELECT * FROM matches WHERE id = ?', [result.insertId]);
    res.status(201).json(newMatch[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/matches/:id', async (req, res) => {
  try {
    const { tournamentId, team1Id, team2Id, refereeId, date, time, venue, status, score1, score2 } = req.body;
    
    // Get old match data
    const [oldMatch] = await db.execute('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    const oldMatchData = oldMatch[0];
    
    // If old match was completed, revert team stats
    if (oldMatchData && oldMatchData.status === 'completed') {
      const oldScore1 = oldMatchData.score1 || 0;
      const oldScore2 = oldMatchData.score2 || 0;
      const oldTeam1Id = oldMatchData.team1Id || oldMatchData.team1_id;
      const oldTeam2Id = oldMatchData.team2Id || oldMatchData.team2_id;
      
      // Revert old stats
      if (oldScore1 > oldScore2) {
        await db.execute('UPDATE teams SET wins = GREATEST(0, wins - 1) WHERE id = ?', [oldTeam1Id]);
        await db.execute('UPDATE teams SET losses = GREATEST(0, losses - 1) WHERE id = ?', [oldTeam2Id]);
      } else if (oldScore1 < oldScore2) {
        await db.execute('UPDATE teams SET losses = GREATEST(0, losses - 1) WHERE id = ?', [oldTeam1Id]);
        await db.execute('UPDATE teams SET wins = GREATEST(0, wins - 1) WHERE id = ?', [oldTeam2Id]);
      } else if (oldScore1 === oldScore2) {
        await db.execute('UPDATE teams SET draws = GREATEST(0, draws - 1) WHERE id = ?', [oldTeam1Id]);
        await db.execute('UPDATE teams SET draws = GREATEST(0, draws - 1) WHERE id = ?', [oldTeam2Id]);
      }
    }
    
    // Update match
    await db.execute(
      'UPDATE matches SET tournamentId = ?, team1Id = ?, team2Id = ?, refereeId = ?, date = ?, time = ?, venue = ?, status = ?, score1 = ?, score2 = ? WHERE id = ?',
      [tournamentId, team1Id, team2Id, refereeId, date, time, venue, status, score1 || 0, score2 || 0, req.params.id]
    );
    
    // Update team stats if match is now completed
    if (status === 'completed') {
      const newScore1 = parseInt(score1) || 0;
      const newScore2 = parseInt(score2) || 0;
      
      if (newScore1 > newScore2) {
        await db.execute('UPDATE teams SET wins = wins + 1 WHERE id = ?', [team1Id]);
        await db.execute('UPDATE teams SET losses = losses + 1 WHERE id = ?', [team2Id]);
      } else if (newScore1 < newScore2) {
        await db.execute('UPDATE teams SET losses = losses + 1 WHERE id = ?', [team1Id]);
        await db.execute('UPDATE teams SET wins = wins + 1 WHERE id = ?', [team2Id]);
      } else {
        await db.execute('UPDATE teams SET draws = draws + 1 WHERE id = ?', [team1Id]);
        await db.execute('UPDATE teams SET draws = draws + 1 WHERE id = ?', [team2Id]);
      }
    }
    
    const [updated] = await db.execute('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/matches/:id', async (req, res) => {
  try {
    // Get match info before deletion
    const [match] = await db.execute('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    
    if (match.length === 0) {
      return res.status(404).json({ error: 'Match not found' });
    }
    
    const matchData = match[0];
    
    // If match was completed, revert team stats
    if (matchData.status === 'completed') {
      const score1 = matchData.score1 || 0;
      const score2 = matchData.score2 || 0;
      const team1Id = matchData.team1Id || matchData.team1_id;
      const team2Id = matchData.team2Id || matchData.team2_id;
      
      // Revert stats
      if (score1 > score2) {
        await db.execute('UPDATE teams SET wins = GREATEST(0, wins - 1) WHERE id = ?', [team1Id]);
        await db.execute('UPDATE teams SET losses = GREATEST(0, losses - 1) WHERE id = ?', [team2Id]);
      } else if (score1 < score2) {
        await db.execute('UPDATE teams SET losses = GREATEST(0, losses - 1) WHERE id = ?', [team1Id]);
        await db.execute('UPDATE teams SET wins = GREATEST(0, wins - 1) WHERE id = ?', [team2Id]);
      } else if (score1 === score2) {
        await db.execute('UPDATE teams SET draws = GREATEST(0, draws - 1) WHERE id = ?', [team1Id]);
        await db.execute('UPDATE teams SET draws = GREATEST(0, draws - 1) WHERE id = ?', [team2Id]);
      }
    }
    
    // Delete match
    await db.execute('DELETE FROM matches WHERE id = ?', [req.params.id]);
    
    res.json({ 
      message: 'Match deleted successfully',
      deleted: {
        match: matchData,
        statsReverted: matchData.status === 'completed'
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});

