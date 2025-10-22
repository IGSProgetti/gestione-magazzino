# Backend - Gestione Magazzino e Consegne

Backend API REST per il sistema di gestione magazzino e consegne.

## 🚀 Installazione Locale (Prima di Deploy)

### Prerequisiti
- Node.js installato (versione 16 o superiore)
- PostgreSQL installato localmente OPPURE account DigitalOcean con database

### Passo 1: Installa le dipendenze
```bash
cd backend
npm install
```

### Passo 2: Configura il file .env
Copia il file `.env.example` in `.env`:
```bash
cp .env.example .env
```

Poi modifica il file `.env` con le tue credenziali del database.

**Se usi PostgreSQL locale:**
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/gestione_magazzino
```

**Se usi DigitalOcean Database:**
```
DATABASE_URL=postgresql://[stringa_fornita_da_digitalocean]
```

### Passo 3: Avvia il server
```bash
npm start
```

Il server sarà disponibile su `http://localhost:5000`

### Passo 4: Testa che funzioni
Apri il browser e vai a:
```
http://localhost:5000/api/health
```

Dovresti vedere:
```json
{"status":"ok","message":"Server attivo e funzionante"}
```

## 📝 Credenziali Utente Admin di Default

Dopo la prima inizializzazione del database:
- **Username**: `admin`
- **Password**: `admin123`

⚠️ **IMPORTANTE**: Cambia la password admin appena possibile!

## 🔧 Sviluppo

Per avviare in modalità sviluppo con auto-reload:
```bash
npm run dev
```

## 📡 API Endpoints

### Autenticazione
- `POST /api/auth/login` - Login utente

### Utenti (Solo Admin)
- `GET /api/users` - Lista utenti
- `POST /api/users` - Crea utente
- `PUT /api/users/:id` - Modifica utente
- `DELETE /api/users/:id` - Elimina utente

### Clienti
- `GET /api/clienti` - Lista clienti
- `POST /api/clienti` - Crea cliente
- `PUT /api/clienti/:id` - Modifica cliente
- `DELETE /api/clienti/:id` - Elimina cliente

### Mezzi
- `GET /api/mezzi` - Lista mezzi
- `POST /api/mezzi` - Crea mezzo
- `PUT /api/mezzi/:id` - Modifica mezzo
- `DELETE /api/mezzi/:id` - Elimina mezzo

### Autisti
- `GET /api/autisti` - Lista autisti
- `POST /api/autisti` - Crea autista
- `PUT /api/autisti/:id` - Modifica autista
- `DELETE /api/autisti/:id` - Elimina autista

### Prodotti
- `GET /api/prodotti` - Lista prodotti
- `POST /api/prodotti` - Crea prodotto
- `PUT /api/prodotti/:id` - Modifica prodotto
- `DELETE /api/prodotti/:id` - Elimina prodotto

### Consegne
- `GET /api/consegne` - Lista consegne
- `POST /api/consegne` - Crea consegna
- `PUT /api/consegne/:id` - Modifica consegna
- `DELETE /api/consegne/:id` - Elimina consegna

### Listini Personalizzati
- `GET /api/listini/:clienteId` - Ottieni listino cliente
- `POST /api/listini` - Salva/Aggiorna listino

### Registri Chilometri
- `GET /api/registri-km` - Lista registri
- `POST /api/registri-km` - Crea registro

## 🔒 Sicurezza

Tutte le route (tranne `/api/auth/login`) richiedono un token JWT nell'header:
```
Authorization: Bearer [il_tuo_token]
```

## 🌐 Deploy su DigitalOcean

Vedi la guida completa nel file `DEPLOY_GUIDE.md`
