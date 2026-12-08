const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

let db = null;
let dbPath = '';

// Helper para converter resultados sql.js para formato de array de objetos
function queryAll(sql, params = []) {
  try {
    const stmt = db.prepare(sql);
    if (params.length > 0) stmt.bind(params);
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  } catch (err) {
    console.error('Query error:', sql, err);
    return [];
  }
}

function queryOne(sql, params = []) {
  const results = queryAll(sql, params);
  return results.length > 0 ? results[0] : null;
}

function runSql(sql, params = []) {
  try {
    db.run(sql, params);
    saveDatabase();
    return true;
  } catch (err) {
    console.error('Run error:', sql, err);
    return false;
  }
}

function getLastInsertId() {
  const row = queryOne('SELECT last_insert_rowid() as id');
  return row ? row.id : 0;
}

function saveDatabase() {
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  } catch (err) {
    console.error('Error saving database:', err);
  }
}

async function initDatabase() {
  const SQL = await initSqlJs();
  dbPath = path.join(app.getPath('userData'), 'livestream_hub.db');

  try {
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      db = new SQL.Database(fileBuffer);
    } else {
      db = new SQL.Database();
    }
  } catch (err) {
    console.error('Error opening database, creating new one:', err);
    db = new SQL.Database();
  }

  // Ativar foreign keys
  db.run('PRAGMA foreign_keys = ON');

  // Inicializar Tabelas
  db.run(`
    CREATE TABLE IF NOT EXISTS lives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      title TEXT NOT NULL,
      url TEXT,
      status TEXT DEFAULT 'scheduled',
      started_at TEXT,
      ended_at TEXT,
      views INTEGER DEFAULT 0,
      peak_viewers INTEGER DEFAULT 0,
      total_gifts INTEGER DEFAULT 0,
      gift_value REAL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS gifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      live_id INTEGER NOT NULL,
      donor_name TEXT NOT NULL,
      gift_name TEXT DEFAULT '',
      gift_value REAL DEFAULT 0,
      quantity INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (live_id) REFERENCES lives(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      thumbnail TEXT DEFAULT '',
      game_type TEXT NOT NULL,
      url_or_path TEXT NOT NULL,
      notes TEXT DEFAULT '',
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS live_games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      live_id INTEGER NOT NULL,
      game_id INTEGER NOT NULL,
      started_at TEXT DEFAULT (datetime('now')),
      ended_at TEXT,
      FOREIGN KEY (live_id) REFERENCES lives(id) ON DELETE CASCADE,
      FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      target_value REAL NOT NULL,
      current_value REAL DEFAULT 0,
      goal_type TEXT DEFAULT 'gifts',
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  // Seed inicial com jogos de exemplo
  const gamesCount = queryOne('SELECT COUNT(id) as count FROM games');
  if (gamesCount && gamesCount.count === 0) {
    db.run(
      `INSERT INTO games (name, description, game_type, url_or_path, notes, is_active) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'Jamal Dance Live',
        'Jogo interativo no Roblox com reações a presentes da live do TikTok/YouTube',
        'roblox',
        'https://www.roblox.com/games/jamal-dance-live',
        'Executar junto à live do TikTok/YouTube',
        1
      ]
    );
  }

  const interactiveCount = queryOne("SELECT COUNT(id) as count FROM games WHERE game_type = 'interactive'");
  if (interactiveCount && interactiveCount.count === 0) {
    db.run(
      `INSERT INTO games (name, description, game_type, url_or_path, notes, is_active) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'Enquete Interativa (Votação por Rosas)',
        'Overlay interativo com votação na live do TikTok em tempo real. Cada rosa enviada no chat conta como 1 voto para o candidato.',
        'interactive',
        'C:\\Users\\Conhecido\\Desktop\\jogos interativos\\overlay.html',
        'Pasta: C:\\Users\\Conhecido\\Desktop\\jogos interativos. Pode ser aberto no navegador ou adicionado como fonte de navegador (Browser Source) no OBS Studio.',
        1
      ]
    );
  }

  saveDatabase();
  console.log('Database initialized at:', dbPath);
  return db;
}

module.exports = {
  initDatabase,

  // LIVES
  getLives: (filters = {}) => {
    let query = 'SELECT * FROM lives';
    const params = [];

    if (filters.status) {
      query += ' WHERE status = ?';
      params.push(filters.status);
    }
    if (filters.platform) {
      query += params.length > 0 ? ' AND' : ' WHERE';
      query += ' platform = ?';
      params.push(filters.platform);
    }

    query += ' ORDER BY created_at DESC';
    return queryAll(query, params);
  },

  addLive: (data) => {
    const startedAt = data.status === 'active' ? new Date().toISOString() : null;
    runSql(
      `INSERT INTO lives (platform, title, url, status, started_at) VALUES (?, ?, ?, ?, ?)`,
      [data.platform, data.title, data.url || '', data.status || 'scheduled', startedAt]
    );
    const id = getLastInsertId();
    return { id, ...data };
  },

  updateLive: (id, data) => {
    const keys = Object.keys(data);
    if (keys.length === 0) return false;

    const sets = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => data[k]);
    values.push(id);

    return runSql(`UPDATE lives SET ${sets} WHERE id = ?`, values);
  },

  deleteLive: (id) => {
    return runSql('DELETE FROM lives WHERE id = ?', [id]);
  },

  // GIFTS
  getGifts: (liveId) => {
    return queryAll('SELECT * FROM gifts WHERE live_id = ? ORDER BY created_at DESC', [liveId]);
  },

  addGift: (data) => {
    runSql(
      `INSERT INTO gifts (live_id, donor_name, gift_name, gift_value, quantity) VALUES (?, ?, ?, ?, ?)`,
      [data.live_id, data.donor_name, data.gift_name || '', data.gift_value || 0, data.quantity || 1]
    );
    // Atualizar totais na live
    runSql(
      `UPDATE lives SET total_gifts = total_gifts + ?, gift_value = gift_value + (? * ?) WHERE id = ?`,
      [data.quantity || 1, data.gift_value || 0, data.quantity || 1, data.live_id]
    );
    return getLastInsertId();
  },

  getTopDonors: (liveId, limit = 10) => {
    if (liveId) {
      return queryAll(
        `SELECT donor_name, SUM(gift_value * quantity) as total_value, SUM(quantity) as total_gifts 
         FROM gifts WHERE live_id = ? GROUP BY donor_name ORDER BY total_value DESC LIMIT ?`,
        [liveId, limit]
      );
    }
    return queryAll(
      `SELECT donor_name, SUM(gift_value * quantity) as total_value, SUM(quantity) as total_gifts 
       FROM gifts GROUP BY donor_name ORDER BY total_value DESC LIMIT ?`,
      [limit]
    );
  },

  // GAMES
  getGames: () => {
    return queryAll('SELECT * FROM games ORDER BY created_at DESC');
  },

  addGame: (data) => {
    runSql(
      `INSERT INTO games (name, description, thumbnail, game_type, url_or_path, notes, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.name, data.description || '', data.thumbnail || '', data.game_type, data.url_or_path, data.notes || '', data.is_active !== undefined ? data.is_active : 1]
    );
    const id = getLastInsertId();
    return { id, ...data };
  },

  updateGame: (id, data) => {
    const keys = Object.keys(data);
    if (keys.length === 0) return false;

    const sets = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => data[k]);
    values.push(id);

    return runSql(`UPDATE games SET ${sets} WHERE id = ?`, values);
  },

  deleteGame: (id) => {
    return runSql('DELETE FROM games WHERE id = ?', [id]);
  },

  // LIVE GAMES
  getLiveGames: (liveId) => {
    return queryAll(
      `SELECT lg.*, g.name, g.game_type, g.thumbnail 
       FROM live_games lg JOIN games g ON lg.game_id = g.id 
       WHERE lg.live_id = ?`,
      [liveId]
    );
  },

  linkGameToLive: (liveId, gameId) => {
    runSql('INSERT INTO live_games (live_id, game_id) VALUES (?, ?)', [liveId, gameId]);
    const id = getLastInsertId();
    return { id, live_id: liveId, game_id: gameId };
  },

  unlinkGameFromLive: (id) => {
    return runSql('UPDATE live_games SET ended_at = datetime("now") WHERE id = ?', [id]);
  },

  // GOALS
  getGoals: () => {
    return queryAll('SELECT * FROM goals ORDER BY created_at DESC');
  },

  addGoal: (data) => {
    runSql(
      `INSERT INTO goals (title, target_value, current_value, goal_type, is_active) VALUES (?, ?, ?, ?, ?)`,
      [data.title, data.target_value, data.current_value || 0, data.goal_type || 'gifts', data.is_active !== undefined ? data.is_active : 1]
    );
    const id = getLastInsertId();
    return { id, ...data };
  },

  updateGoal: (id, data) => {
    const keys = Object.keys(data);
    if (keys.length === 0) return false;

    const sets = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => data[k]);
    values.push(id);

    return runSql(`UPDATE goals SET ${sets} WHERE id = ?`, values);
  },

  deleteGoal: (id) => {
    return runSql('DELETE FROM goals WHERE id = ?', [id]);
  },

  // STATS E HISTORY
  getStats: () => {
    const row = queryOne(`
      SELECT 
        COUNT(id) as totalLives,
        COALESCE(SUM(views), 0) as totalViews,
        COALESCE(SUM(total_gifts), 0) as totalGifts,
        COALESCE(SUM(gift_value), 0) as totalGiftValue,
        COALESCE(AVG(peak_viewers), 0) as avgViewers
      FROM lives
      WHERE status = 'ended'
    `);

    const durationRow = queryOne(`
      SELECT COALESCE(AVG((julianday(ended_at) - julianday(started_at)) * 24 * 60), 0) as avgDurationMinutes
      FROM lives
      WHERE status = 'ended' AND started_at IS NOT NULL AND ended_at IS NOT NULL
    `);

    return {
      totalLives: row ? row.totalLives : 0,
      totalViews: row ? row.totalViews : 0,
      totalGifts: row ? row.totalGifts : 0,
      totalGiftValue: row ? row.totalGiftValue : 0,
      avgViewers: row ? Math.round(row.avgViewers) : 0,
      avgDuration: durationRow ? Math.round(durationRow.avgDurationMinutes) : 0
    };
  },

  getHistory: (limit = 10) => {
    return queryAll('SELECT * FROM lives WHERE status = "ended" ORDER BY ended_at DESC LIMIT ?', [limit]);
  }
};
