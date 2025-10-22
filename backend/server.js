const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Configurazione Database PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Secret per JWT
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// ============================================
// MIDDLEWARE DI AUTENTICAZIONE
// ============================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token non fornito' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token non valido' });
    }
    req.user = user;
    next();
  });
};

// ============================================
// INIZIALIZZAZIONE DATABASE
// ============================================
const initDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        nome VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS clienti (
        id SERIAL PRIMARY KEY,
        ragione_sociale VARCHAR(255) NOT NULL,
        indirizzo TEXT,
        telefono VARCHAR(50),
        email VARCHAR(255),
        listino_pers VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS mezzi (
        id SERIAL PRIMARY KEY,
        targa VARCHAR(50) UNIQUE NOT NULL,
        modello VARCHAR(255) NOT NULL,
        portata VARCHAR(50),
        stato VARCHAR(50) DEFAULT 'Disponibile',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS autisti (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(100) NOT NULL,
        cognome VARCHAR(100) NOT NULL,
        telefono VARCHAR(50),
        patente VARCHAR(50),
        scadenza_patente DATE,
        stato VARCHAR(50) DEFAULT 'Attivo',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS prodotti (
        id SERIAL PRIMARY KEY,
        codice VARCHAR(100) UNIQUE NOT NULL,
        descrizione TEXT NOT NULL,
        categoria VARCHAR(100),
        quantita DECIMAL(10,2) DEFAULT 0,
        prezzo_base DECIMAL(10,2) NOT NULL,
        um VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS consegne (
        id SERIAL PRIMARY KEY,
        data_ordine DATE NOT NULL,
        cliente VARCHAR(255) NOT NULL,
        destinatario TEXT,
        pedane_da_consegnare VARCHAR(50),
        n_lista_abruzzo_dist VARCHAR(100),
        data_consegna_richiesta DATE,
        fascia_oraria_richiesta VARCHAR(50),
        pedane_intere VARCHAR(50),
        autista VARCHAR(255),
        mezzo VARCHAR(255),
        giro1 VARCHAR(50),
        giro2 VARCHAR(50),
        data_consegna DATE,
        fascia_oraria_effettiva VARCHAR(50),
        ddt_n VARCHAR(100),
        ddt_rientrato BOOLEAN DEFAULT false,
        riscontro_vuoti VARCHAR(50),
        epal_rientrate VARCHAR(50),
        consegna_effettuata BOOLEAN DEFAULT false,
        note TEXT,
        prodotti_ordinati JSONB,
        creato_da VARCHAR(100),
        creato_il TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        modificato_da VARCHAR(100),
        modificato_il TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS listini_personalizzati (
        id SERIAL PRIMARY KEY,
        cliente_id INTEGER REFERENCES clienti(id) ON DELETE CASCADE,
        prodotti JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS registri_km (
        id SERIAL PRIMARY KEY,
        data DATE NOT NULL,
        mezzo_id INTEGER REFERENCES mezzi(id),
        autista_id INTEGER REFERENCES autisti(id),
        km_partenza DECIMAL(10,2),
        km_arrivo DECIMAL(10,2),
        km_totali DECIMAL(10,2),
        note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Crea utente admin di default se non esiste
    const adminCheck = await pool.query('SELECT * FROM users WHERE username = $1', ['admin']);
    if (adminCheck.rows.length === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await pool.query(
        'INSERT INTO users (username, password, role, nome) VALUES ($1, $2, $3, $4)',
        ['admin', hashedPassword, 'Admin', 'Amministratore']
      );
      console.log('✅ Utente admin creato (username: admin, password: admin123)');
    }

    console.log('✅ Database inizializzato con successo');
  } catch (error) {
    console.error('❌ Errore inizializzazione database:', error);
  }
};

// ============================================
// ROUTE DI AUTENTICAZIONE
// ============================================

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: 'Credenziali non valide' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenziali non valide' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        nome: user.nome
      }
    });
  } catch (error) {
    console.error('Errore login:', error);
    res.status(500).json({ error: 'Errore durante il login' });
  }
});

// ============================================
// ROUTE USERS
// ============================================

// Get all users
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, username, role, nome, created_at FROM users ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Errore recupero utenti:', error);
    res.status(500).json({ error: 'Errore durante il recupero degli utenti' });
  }
});

// Create user
app.post('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Permesso negato' });
    }

    const { username, password, role, nome } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      'INSERT INTO users (username, password, role, nome) VALUES ($1, $2, $3, $4) RETURNING id, username, role, nome, created_at',
      [username, hashedPassword, role, nome]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Errore creazione utente:', error);
    if (error.code === '23505') {
      res.status(400).json({ error: 'Username già esistente' });
    } else {
      res.status(500).json({ error: 'Errore durante la creazione dell\'utente' });
    }
  }
});

// Update user
app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Permesso negato' });
    }

    const { id } = req.params;
    const { username, password, role, nome } = req.body;

    let query, values;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      query = 'UPDATE users SET username = $1, password = $2, role = $3, nome = $4 WHERE id = $5 RETURNING id, username, role, nome';
      values = [username, hashedPassword, role, nome, id];
    } else {
      query = 'UPDATE users SET username = $1, role = $2, nome = $3 WHERE id = $4 RETURNING id, username, role, nome';
      values = [username, role, nome, id];
    }

    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Errore aggiornamento utente:', error);
    res.status(500).json({ error: 'Errore durante l\'aggiornamento dell\'utente' });
  }
});

// Delete user
app.delete('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Permesso negato' });
    }

    const { id } = req.params;
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ message: 'Utente eliminato con successo' });
  } catch (error) {
    console.error('Errore eliminazione utente:', error);
    res.status(500).json({ error: 'Errore durante l\'eliminazione dell\'utente' });
  }
});

// ============================================
// ROUTE CLIENTI
// ============================================

app.get('/api/clienti', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clienti ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Errore recupero clienti:', error);
    res.status(500).json({ error: 'Errore durante il recupero dei clienti' });
  }
});

app.post('/api/clienti', authenticateToken, async (req, res) => {
  try {
    const { ragioneSociale, indirizzo, telefono, email, listinoPers } = req.body;
    const result = await pool.query(
      'INSERT INTO clienti (ragione_sociale, indirizzo, telefono, email, listino_pers) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [ragioneSociale, indirizzo, telefono, email, listinoPers]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Errore creazione cliente:', error);
    res.status(500).json({ error: 'Errore durante la creazione del cliente' });
  }
});

app.put('/api/clienti/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { ragioneSociale, indirizzo, telefono, email, listinoPers } = req.body;
    const result = await pool.query(
      'UPDATE clienti SET ragione_sociale = $1, indirizzo = $2, telefono = $3, email = $4, listino_pers = $5 WHERE id = $6 RETURNING *',
      [ragioneSociale, indirizzo, telefono, email, listinoPers, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Errore aggiornamento cliente:', error);
    res.status(500).json({ error: 'Errore durante l\'aggiornamento del cliente' });
  }
});

app.delete('/api/clienti/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM clienti WHERE id = $1', [id]);
    res.json({ message: 'Cliente eliminato con successo' });
  } catch (error) {
    console.error('Errore eliminazione cliente:', error);
    res.status(500).json({ error: 'Errore durante l\'eliminazione del cliente' });
  }
});

// ============================================
// ROUTE MEZZI
// ============================================

app.get('/api/mezzi', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM mezzi ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Errore recupero mezzi:', error);
    res.status(500).json({ error: 'Errore durante il recupero dei mezzi' });
  }
});

app.post('/api/mezzi', authenticateToken, async (req, res) => {
  try {
    const { targa, modello, portata, stato } = req.body;
    const result = await pool.query(
      'INSERT INTO mezzi (targa, modello, portata, stato) VALUES ($1, $2, $3, $4) RETURNING *',
      [targa, modello, portata, stato]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Errore creazione mezzo:', error);
    res.status(500).json({ error: 'Errore durante la creazione del mezzo' });
  }
});

app.put('/api/mezzi/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { targa, modello, portata, stato } = req.body;
    const result = await pool.query(
      'UPDATE mezzi SET targa = $1, modello = $2, portata = $3, stato = $4 WHERE id = $5 RETURNING *',
      [targa, modello, portata, stato, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Errore aggiornamento mezzo:', error);
    res.status(500).json({ error: 'Errore durante l\'aggiornamento del mezzo' });
  }
});

app.delete('/api/mezzi/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM mezzi WHERE id = $1', [id]);
    res.json({ message: 'Mezzo eliminato con successo' });
  } catch (error) {
    console.error('Errore eliminazione mezzo:', error);
    res.status(500).json({ error: 'Errore durante l\'eliminazione del mezzo' });
  }
});

// ============================================
// ROUTE AUTISTI
// ============================================

app.get('/api/autisti', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM autisti ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Errore recupero autisti:', error);
    res.status(500).json({ error: 'Errore durante il recupero degli autisti' });
  }
});

app.post('/api/autisti', authenticateToken, async (req, res) => {
  try {
    const { nome, cognome, telefono, patente, scadenzaPatente, stato } = req.body;
    const result = await pool.query(
      'INSERT INTO autisti (nome, cognome, telefono, patente, scadenza_patente, stato) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [nome, cognome, telefono, patente, scadenzaPatente, stato]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Errore creazione autista:', error);
    res.status(500).json({ error: 'Errore durante la creazione dell\'autista' });
  }
});

app.put('/api/autisti/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, cognome, telefono, patente, scadenzaPatente, stato } = req.body;
    const result = await pool.query(
      'UPDATE autisti SET nome = $1, cognome = $2, telefono = $3, patente = $4, scadenza_patente = $5, stato = $6 WHERE id = $7 RETURNING *',
      [nome, cognome, telefono, patente, scadenzaPatente, stato, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Errore aggiornamento autista:', error);
    res.status(500).json({ error: 'Errore durante l\'aggiornamento dell\'autista' });
  }
});

app.delete('/api/autisti/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM autisti WHERE id = $1', [id]);
    res.json({ message: 'Autista eliminato con successo' });
  } catch (error) {
    console.error('Errore eliminazione autista:', error);
    res.status(500).json({ error: 'Errore durante l\'eliminazione dell\'autista' });
  }
});

// ============================================
// ROUTE PRODOTTI
// ============================================

app.get('/api/prodotti', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM prodotti ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Errore recupero prodotti:', error);
    res.status(500).json({ error: 'Errore durante il recupero dei prodotti' });
  }
});

app.post('/api/prodotti', authenticateToken, async (req, res) => {
  try {
    const { codice, descrizione, categoria, quantita, prezzoBase, um } = req.body;
    const result = await pool.query(
      'INSERT INTO prodotti (codice, descrizione, categoria, quantita, prezzo_base, um) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [codice, descrizione, categoria, quantita, prezzoBase, um]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Errore creazione prodotto:', error);
    res.status(500).json({ error: 'Errore durante la creazione del prodotto' });
  }
});

app.put('/api/prodotti/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { codice, descrizione, categoria, quantita, prezzoBase, um } = req.body;
    const result = await pool.query(
      'UPDATE prodotti SET codice = $1, descrizione = $2, categoria = $3, quantita = $4, prezzo_base = $5, um = $6 WHERE id = $7 RETURNING *',
      [codice, descrizione, categoria, quantita, prezzoBase, um, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Errore aggiornamento prodotto:', error);
    res.status(500).json({ error: 'Errore durante l\'aggiornamento del prodotto' });
  }
});

app.delete('/api/prodotti/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM prodotti WHERE id = $1', [id]);
    res.json({ message: 'Prodotto eliminato con successo' });
  } catch (error) {
    console.error('Errore eliminazione prodotto:', error);
    res.status(500).json({ error: 'Errore durante l\'eliminazione del prodotto' });
  }
});

// ============================================
// ROUTE CONSEGNE
// ============================================

app.get('/api/consegne', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM consegne ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Errore recupero consegne:', error);
    res.status(500).json({ error: 'Errore durante il recupero delle consegne' });
  }
});

app.post('/api/consegne', authenticateToken, async (req, res) => {
  try {
    const consegna = req.body;
    const result = await pool.query(
      `INSERT INTO consegne (
        data_ordine, cliente, destinatario, pedane_da_consegnare, n_lista_abruzzo_dist,
        data_consegna_richiesta, fascia_oraria_richiesta, pedane_intere, autista, mezzo,
        giro1, giro2, data_consegna, fascia_oraria_effettiva, ddt_n, ddt_rientrato,
        riscontro_vuoti, epal_rientrate, consegna_effettuata, note, prodotti_ordinati,
        creato_da, creato_il
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
      RETURNING *`,
      [
        consegna.dataOrdine, consegna.cliente, consegna.destinatario, consegna.pedaneDaConsegnare,
        consegna.nListaAbruzzoDist, consegna.dataConsegnaRichiesta, consegna.fasciaOrariaRichiesta,
        consegna.pedaneIntere, consegna.autista, consegna.mezzo, consegna.giro1, consegna.giro2,
        consegna.dataConsegna, consegna.fasciaOrariaEffettiva, consegna.ddtN, consegna.ddtRientrato,
        consegna.riscontroVuoti, consegna.epalRientrate, consegna.consegnaEffettuata, consegna.note,
        JSON.stringify(consegna.prodottiOrdinati || []), req.user.username, new Date()
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Errore creazione consegna:', error);
    res.status(500).json({ error: 'Errore durante la creazione della consegna' });
  }
});

app.put('/api/consegne/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const consegna = req.body;
    const result = await pool.query(
      `UPDATE consegne SET 
        data_ordine = $1, cliente = $2, destinatario = $3, pedane_da_consegnare = $4,
        n_lista_abruzzo_dist = $5, data_consegna_richiesta = $6, fascia_oraria_richiesta = $7,
        pedane_intere = $8, autista = $9, mezzo = $10, giro1 = $11, giro2 = $12,
        data_consegna = $13, fascia_oraria_effettiva = $14, ddt_n = $15, ddt_rientrato = $16,
        riscontro_vuoti = $17, epal_rientrate = $18, consegna_effettuata = $19, note = $20,
        prodotti_ordinati = $21, modificato_da = $22, modificato_il = $23
      WHERE id = $24 RETURNING *`,
      [
        consegna.dataOrdine, consegna.cliente, consegna.destinatario, consegna.pedaneDaConsegnare,
        consegna.nListaAbruzzoDist, consegna.dataConsegnaRichiesta, consegna.fasciaOrariaRichiesta,
        consegna.pedaneIntere, consegna.autista, consegna.mezzo, consegna.giro1, consegna.giro2,
        consegna.dataConsegna, consegna.fasciaOrariaEffettiva, consegna.ddtN, consegna.ddtRientrato,
        consegna.riscontroVuoti, consegna.epalRientrate, consegna.consegnaEffettuata, consegna.note,
        JSON.stringify(consegna.prodottiOrdinati || []), req.user.username, new Date(), id
      ]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Errore aggiornamento consegna:', error);
    res.status(500).json({ error: 'Errore durante l\'aggiornamento della consegna' });
  }
});

app.delete('/api/consegne/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM consegne WHERE id = $1', [id]);
    res.json({ message: 'Consegna eliminata con successo' });
  } catch (error) {
    console.error('Errore eliminazione consegna:', error);
    res.status(500).json({ error: 'Errore durante l\'eliminazione della consegna' });
  }
});

// ============================================
// ROUTE LISTINI PERSONALIZZATI
// ============================================

app.get('/api/listini/:clienteId', authenticateToken, async (req, res) => {
  try {
    const { clienteId } = req.params;
    const result = await pool.query('SELECT * FROM listini_personalizzati WHERE cliente_id = $1', [clienteId]);
    res.json(result.rows[0] || { prodotti: [] });
  } catch (error) {
    console.error('Errore recupero listino:', error);
    res.status(500).json({ error: 'Errore durante il recupero del listino' });
  }
});

app.post('/api/listini', authenticateToken, async (req, res) => {
  try {
    const { clienteId, prodotti } = req.body;
    
    // Verifica se esiste già un listino per questo cliente
    const existing = await pool.query('SELECT id FROM listini_personalizzati WHERE cliente_id = $1', [clienteId]);
    
    if (existing.rows.length > 0) {
      // Aggiorna il listino esistente
      const result = await pool.query(
        'UPDATE listini_personalizzati SET prodotti = $1 WHERE cliente_id = $2 RETURNING *',
        [JSON.stringify(prodotti), clienteId]
      );
      res.json(result.rows[0]);
    } else {
      // Crea nuovo listino
      const result = await pool.query(
        'INSERT INTO listini_personalizzati (cliente_id, prodotti) VALUES ($1, $2) RETURNING *',
        [clienteId, JSON.stringify(prodotti)]
      );
      res.status(201).json(result.rows[0]);
    }
  } catch (error) {
    console.error('Errore salvataggio listino:', error);
    res.status(500).json({ error: 'Errore durante il salvataggio del listino' });
  }
});

// ============================================
// ROUTE REGISTRI KM
// ============================================

app.get('/api/registri-km', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM registri_km ORDER BY data DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Errore recupero registri km:', error);
    res.status(500).json({ error: 'Errore durante il recupero dei registri km' });
  }
});

app.post('/api/registri-km', authenticateToken, async (req, res) => {
  try {
    const { data, mezzoId, autistaId, kmPartenza, kmArrivo, kmTotali, note } = req.body;
    const result = await pool.query(
      'INSERT INTO registri_km (data, mezzo_id, autista_id, km_partenza, km_arrivo, km_totali, note) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [data, mezzoId, autistaId, kmPartenza, kmArrivo, kmTotali, note]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Errore creazione registro km:', error);
    res.status(500).json({ error: 'Errore durante la creazione del registro km' });
  }
});

// ============================================
// ROUTE DI SALUTE
// ============================================

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server attivo e funzionante' });
});

// ============================================
// AVVIO SERVER
// ============================================

const PORT = process.env.PORT || 5000;

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server in ascolto sulla porta ${PORT}`);
    console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  });
});
