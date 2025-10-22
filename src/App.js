import React, { useState, useEffect } from 'react';
import { Truck, Package, Users, Car, BarChart3, Download, Plus, Edit2, Trash2, Search, X, Calendar, LogOut, User, Lock, ChevronDown, ChevronRight } from 'lucide-react';
import { DataGrid } from 'react-data-grid';

const GestioneMagazzino = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // App State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [consegne, setConsegne] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [mezzi, setMezzi] = useState([]);
  const [autisti, setAutisti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [listiniPersonalizzati, setListiniPersonalizzati] = useState([]);
  const [registriKm, setRegistriKm] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  /// Stato temporaneo per aggiungere prodotti
  const [tempProdotto, setTempProdotto] = useState({
    prodottoId: '',
    quantita: 1
  });

  // Stato per vista consegne organizzata
  const [vistaOrganizzata, setVistaOrganizzata] = useState(false);
  const [dateEspanse, setDateEspanse] = useState({});
  const [giriEspansi, setGiriEspansi] = useState({});

  // Filtri Analisi
  const [filtriAnalisi, setFiltriAnalisi] = useState({
    autista: '',
    cliente: '',
    mezzo: '',
    prodotti: [], // Array per selezione multipla
    zona: '',
    dataInizio: '',
    dataFine: '',
    statoConsegna: '',
    giro: ''
  });

  // Carica dati dal localStorage
  useEffect(() => {
    const loadData = () => {
      const savedCurrentUser = localStorage.getItem('currentUser');
      const savedUsers = localStorage.getItem('users');
      const savedConsegne = localStorage.getItem('consegne');
      const savedClienti = localStorage.getItem('clienti');
      const savedMezzi = localStorage.getItem('mezzi');
      const savedAutisti = localStorage.getItem('autisti');
      const savedProdotti = localStorage.getItem('prodotti');
      const savedListini = localStorage.getItem('listiniPersonalizzati');
      const savedRegistriKm = localStorage.getItem('registriKm');

      if (savedCurrentUser) setCurrentUser(JSON.parse(savedCurrentUser));
      
      // Inizializza utente admin di default se non esistono utenti
      if (savedUsers) {
        const usersData = JSON.parse(savedUsers);
        if (usersData.length === 0) {
          // Se l'array è vuoto, ricrea l'admin
          const defaultAdmin = {
            id: 1,
            username: 'admin',
            password: 'admin123',
            role: 'Admin',
            nome: 'Amministratore',
            createdAt: new Date().toISOString()
          };
          setUsers([defaultAdmin]);
          localStorage.setItem('users', JSON.stringify([defaultAdmin]));
        } else {
          setUsers(usersData);
        }
      } else {
        // Se non esiste proprio la chiave, crea l'admin
        const defaultAdmin = {
          id: 1,
          username: 'admin',
          password: 'admin123',
          role: 'Admin',
          nome: 'Amministratore',
          createdAt: new Date().toISOString()
        };
        setUsers([defaultAdmin]);
        localStorage.setItem('users', JSON.stringify([defaultAdmin]));
      }

      // Carica o inizializza dati di esempio
      if (savedConsegne) {
        setConsegne(JSON.parse(savedConsegne));
      }

      if (savedClienti) {
        setClienti(JSON.parse(savedClienti));
      }

      if (savedMezzi) {
        setMezzi(JSON.parse(savedMezzi));
      }

      if (savedAutisti) {
        setAutisti(JSON.parse(savedAutisti));
      }

      if (savedProdotti) {
        setProdotti(JSON.parse(savedProdotti));
      }

      if (savedListini) setListiniPersonalizzati(JSON.parse(savedListini));
      

      if (savedRegistriKm) setRegistriKm(JSON.parse(savedRegistriKm));
    };
    loadData();
  }, []);

  // Salva dati automaticamente
  useEffect(() => { if (currentUser) localStorage.setItem('currentUser', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('consegne', JSON.stringify(consegne)); }, [consegne]);
  useEffect(() => { localStorage.setItem('clienti', JSON.stringify(clienti)); }, [clienti]);
  useEffect(() => { localStorage.setItem('mezzi', JSON.stringify(mezzi)); }, [mezzi]);
  useEffect(() => { localStorage.setItem('autisti', JSON.stringify(autisti)); }, [autisti]);
  useEffect(() => { localStorage.setItem('prodotti', JSON.stringify(prodotti)); }, [prodotti]);
  useEffect(() => { localStorage.setItem('listiniPersonalizzati', JSON.stringify(listiniPersonalizzati)); }, [listiniPersonalizzati]);
  useEffect(() => { localStorage.setItem('registriKm', JSON.stringify(registriKm)); }, [registriKm]);

  // Funzioni Auth
  const handleLogin = (e) => {
    e.preventDefault();
    
    const user = users.find(u => u.username === loginForm.username && u.password === loginForm.password);
    
    if (user) {
      setCurrentUser(user);
      setLoginError('');
      setLoginForm({ username: '', password: '' });
    } else {
      setLoginError('Username o password non corretti');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setActiveTab('dashboard');
  };

  // Carica dati di esempio
  const caricaDatiEsempio = () => {
    if (!window.confirm('Vuoi caricare i dati di esempio? Questo sostituirà tutti i dati attuali.')) return;

    const datiEsempioConsegne = [
      {
        id: 1,
        dataOrdine: '2024-10-10',
        cliente: 'Supermercato Roma Centro',
        destinatario: 'Via Nazionale 100, Roma',
        pedaneDaConsegnare: '15',
        nListaAbruzzoDist: 'ABRZ-001',
        dataConsegnaRichiesta: '2024-10-15',
        fasciaOrariaRichiesta: '08:00-12:00',
        pedaneIntere: '15',
        autista: 'Mario Rossi',
        giro1: '1',
        giro2: '',
        dataConsegna: '2024-10-15',
        fasciaOrariaEffettiva: '09:30-10:00',
        ddtN: 'DDT-2024-001',
        ddtRientrato: true,
        riscontroVuoti: '15',
        epalRientrate: '15',
        consegnaEffettuata: true,
        note: 'Consegna prodotti freschi - tutto ok',
        creatoDA: 'admin',
        creatoIl: '2024-10-10T08:00:00.000Z',
        modificatoDa: null,
        modificatoIl: null
      },
      {
        id: 2,
        dataOrdine: '2024-10-12',
        cliente: 'Bar Caffè Milano',
        destinatario: 'Piazza Duomo 5, Milano',
        pedaneDaConsegnare: '8',
        nListaAbruzzoDist: 'MILAN-045',
        dataConsegnaRichiesta: '2024-10-18',
        fasciaOrariaRichiesta: '14:00-18:00',
        pedaneIntere: '8',
        autista: 'Luigi Bianchi',
        giro1: '2',
        giro2: '',
        dataConsegna: '',
        fasciaOrariaEffettiva: '',
        ddtN: 'DDT-2024-002',
        ddtRientrato: false,
        riscontroVuoti: '',
        epalRientrate: '',
        consegnaEffettuata: false,
        note: 'Prodotti per caffetteria - da programmare',
        creatoDA: 'admin',
        creatoIl: '2024-10-12T10:30:00.000Z',
        modificatoDa: null,
        modificatoIl: null
      },
      {
        id: 3,
        dataOrdine: '2024-11-05',
        cliente: 'Ristorante Da Antonio',
        destinatario: 'Corso Italia 88, Pescara',
        pedaneDaConsegnare: '12',
        nListaAbruzzoDist: 'ABRZ-023',
        dataConsegnaRichiesta: '2024-11-08',
        fasciaOrariaRichiesta: '06:00-09:00',
        pedaneIntere: '10',
        autista: 'Giuseppe Verdi',
        giro1: '1',
        giro2: 'A',
        dataConsegna: '2024-11-08',
        fasciaOrariaEffettiva: '07:15-07:45',
        ddtN: 'DDT-2024-003',
        ddtRientrato: true,
        riscontroVuoti: '12',
        epalRientrate: '12',
        consegnaEffettuata: true,
        note: 'Consegna verdure fresche Abruzzo - cliente soddisfatto',
        creatoDA: 'admin',
        creatoIl: '2024-11-05T07:00:00.000Z',
        modificatoDa: 'admin',
        modificatoIl: '2024-11-08T08:00:00.000Z'
      }
    ];

    const datiEsempioClienti = [
      {
        id: 1,
        ragioneSociale: 'Supermercato Roma Centro',
        indirizzo: 'Via Nazionale 100, 00184 Roma',
        telefono: '+39 06 1234567',
        email: 'info@superromacent.it',
        listinoPers: null
      },
      {
        id: 2,
        ragioneSociale: 'Bar Caffè Milano',
        indirizzo: 'Piazza Duomo 5, 20121 Milano',
        telefono: '+39 02 9876543',
        email: 'bar.caffe@milano.it',
        listinoPers: 'listino_bar_milano.xlsx'
      },
      {
        id: 3,
        ragioneSociale: 'Ristorante Da Antonio',
        indirizzo: 'Corso Italia 88, 65122 Pescara',
        telefono: '+39 085 4567890',
        email: 'ristorante.antonio@abruzzo.it',
        listinoPers: null
      }
    ];

    const datiEsempioMezzi = [
      {
        id: 1,
        targa: 'AB123CD',
        modello: 'Iveco Daily 35S',
        portata: '3500',
        stato: 'Disponibile'
      },
      {
        id: 2,
        targa: 'EF456GH',
        modello: 'Fiat Ducato Maxi',
        portata: '2800',
        stato: 'Disponibile'
      },
      {
        id: 3,
        targa: 'IJ789KL',
        modello: 'Mercedes Sprinter',
        portata: '4200',
        stato: 'In manutenzione'
      }
    ];

    const datiEsempioAutisti = [
      {
        id: 1,
        nome: 'Mario',
        cognome: 'Rossi',
        telefono: '+39 333 1234567',
        patente: 'C1E',
        scadenzaPatente: '2026-12-31',
        stato: 'Attivo'
      },
      {
        id: 2,
        nome: 'Luigi',
        cognome: 'Bianchi',
        telefono: '+39 333 9876543',
        patente: 'CE',
        scadenzaPatente: '2025-06-30',
        stato: 'Attivo'
      },
      {
        id: 3,
        nome: 'Giuseppe',
        cognome: 'Verdi',
        telefono: '+39 333 5555555',
        patente: 'C',
        scadenzaPatente: '2027-03-15',
        stato: 'Attivo'
      }
    ];

    const datiEsempioProdotti = [
      {
        id: 1,
        codice: 'PROD-001',
        descrizione: 'Verdure Fresche Abruzzo Mix',
        categoria: 'Ortofrutta',
        quantita: 250,
        prezzoBase: 12.50,
        um: 'kg'
      },
      {
        id: 2,
        codice: 'PROD-002',
        descrizione: 'Caffè Arabica Premium',
        categoria: 'Bevande',
        quantita: 180,
        prezzoBase: 25.00,
        um: 'kg'
      },
      {
        id: 3,
        codice: 'PROD-003',
        descrizione: 'Pasta Italiana Artigianale',
        categoria: 'Alimentari',
        quantita: 500,
        prezzoBase: 3.80,
        um: 'kg'
      }
    ];

    setConsegne(datiEsempioConsegne);
    setClienti(datiEsempioClienti);
    setMezzi(datiEsempioMezzi);
    setAutisti(datiEsempioAutisti);
    setProdotti(datiEsempioProdotti);

    alert('✅ Dati di esempio caricati con successo!');
  };

  // Reset completo del sistema
  const resetSistema = () => {
    if (!window.confirm('⚠️ ATTENZIONE: Questo cancellerà TUTTI i dati (consegne, clienti, autisti, mezzi, prodotti) e resetterà il sistema. Sei sicuro?')) return;
    
    // Cancella tutto
    localStorage.clear();
    
    // Ricrea l'utente admin
    const defaultAdmin = {
      id: 1,
      username: 'admin',
      password: 'admin123',
      role: 'Admin',
      nome: 'Amministratore',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('users', JSON.stringify([defaultAdmin]));
    
    // Ricarica la pagina
    window.location.reload();
  };

  // Controllo permessi
  const canEdit = (section) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    if (currentUser.role === 'Utente Base') return false;
    if (currentUser.role === 'Operatore' && section === 'prodotti') return false;
    return true;
  };

  // Funzioni CRUD
  const openModal = (type, item = null) => {
    setModalType(type);
    setEditingItem(item);
    if (item) {
      setFormData(item);
    } else {
      if (type === 'consegna') {
        setFormData({
          id: Date.now(),
          dataOrdine: '',
          cliente: '',
          destinatario: '',
          pedaneDaConsegnare: '',
          nListaAbruzzoDist: '',
          dataConsegnaRichiesta: '',
          fasciaOrariaRichiesta: '',
          pedaneIntere: '',
          autista: '',
          mezzo: '',
          giro1: '',
          giro2: '',
          dataConsegna: '',
          fasciaOrariaEffettiva: '',
          ddtN: '',
          ddtRientrato: false,
          riscontroVuoti: '',
          epalRientrate: '',
          consegnaEffettuata: false,
          note: '',
          prodottiOrdinati: [], // Array di {prodotto, codice, quantita, prezzoUnitario, totale}
          creatoDA: currentUser.username,
          creatoIl: new Date().toISOString(),
          modificatoDa: null,
          modificatoIl: null
        });
      } else if (type === 'cliente') {
        setFormData({ id: Date.now(), ragioneSociale: '', indirizzo: '', telefono: '', email: '', listinoPers: null });
      } else if (type === 'mezzo') {
        setFormData({ id: Date.now(), targa: '', modello: '', portata: '', stato: 'Disponibile' });
      } else if (type === 'autista') {
        setFormData({ id: Date.now(), nome: '', cognome: '', telefono: '', patente: '', scadenzaPatente: '', stato: 'Attivo' });
      } else if (type === 'prodotto') {
        setFormData({ id: Date.now(), codice: '', descrizione: '', categoria: '', quantita: 0, prezzoBase: 0, um: '' });
      } else if (type === 'user') {
        setFormData({ id: Date.now(), username: '', password: '', role: 'Operatore', nome: '', createdAt: new Date().toISOString() });
      }
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({});
    setTempProdotto({ prodottoId: '', quantita: 1 });
  };

  const handleSave = () => {
    if (modalType === 'consegna') {
      if (editingItem) {
        const updatedConsegna = {
          ...formData,
          modificatoDa: currentUser.username,
          modificatoIl: new Date().toISOString()
        };
        setConsegne(consegne.map(c => c.id === editingItem.id ? updatedConsegna : c));
      } else {
        setConsegne([...consegne, formData]);
      }
    } else if (modalType === 'cliente') {
      if (editingItem) {
        setClienti(clienti.map(c => c.id === editingItem.id ? formData : c));
      } else {
        setClienti([...clienti, formData]);
      }
    } else if (modalType === 'mezzo') {
      if (editingItem) {
        setMezzi(mezzi.map(m => m.id === editingItem.id ? formData : m));
      } else {
        setMezzi([...mezzi, formData]);
      }
    } else if (modalType === 'autista') {
      if (editingItem) {
        setAutisti(autisti.map(a => a.id === editingItem.id ? formData : a));
      } else {
        setAutisti([...autisti, formData]);
      }
    } else if (modalType === 'prodotto') {
      if (editingItem) {
        setProdotti(prodotti.map(p => p.id === editingItem.id ? formData : p));
      } else {
        setProdotti([...prodotti, formData]);
      }
    } else if (modalType === 'user') {
      if (editingItem) {
        setUsers(users.map(u => u.id === editingItem.id ? formData : u));
      } else {
        setUsers([...users, formData]);
      }
    }
    closeModal();
  };

  const handleDelete = (type, id) => {
    if (!window.confirm('Sei sicuro di voler eliminare questo elemento?')) return;
    
    if (type === 'consegna') setConsegne(consegne.filter(c => c.id !== id));
    else if (type === 'cliente') setClienti(clienti.filter(c => c.id !== id));
    else if (type === 'mezzo') setMezzi(mezzi.filter(m => m.id !== id));
    else if (type === 'autista') setAutisti(autisti.filter(a => a.id !== id));
    else if (type === 'prodotto') setProdotti(prodotti.filter(p => p.id !== id));
    else if (type === 'user') setUsers(users.filter(u => u.id !== id));
  };

  // Gestione prodotti nella consegna
  const aggiungiProdottoConsegna = () => {
    if (!tempProdotto.prodottoId || !tempProdotto.quantita) {
      alert('Seleziona un prodotto e inserisci la quantità');
      return;
    }

    const prodotto = prodotti.find(p => p.id === parseInt(tempProdotto.prodottoId));
    if (!prodotto) return;

    const nuovoProdotto = {
      prodottoId: prodotto.id,
      codice: prodotto.codice,
      descrizione: prodotto.descrizione,
      quantita: parseFloat(tempProdotto.quantita),
      prezzoUnitario: prodotto.prezzoBase,
      um: prodotto.um,
      totale: parseFloat(tempProdotto.quantita) * prodotto.prezzoBase
    };

    const prodottiOrdinati = formData.prodottiOrdinati || [];
    setFormData({
      ...formData,
      prodottiOrdinati: [...prodottiOrdinati, nuovoProdotto]
    });

    setTempProdotto({ prodottoId: '', quantita: 1 });
  };

  const rimuoviProdottoConsegna = (index) => {
    const prodottiOrdinati = [...formData.prodottiOrdinati];
    prodottiOrdinati.splice(index, 1);
    setFormData({
      ...formData,
      prodottiOrdinati
    });
  };

  // Export in JSON
  const handleExportExcel = () => {
    const dataStr = JSON.stringify({
      consegne,
      clienti,
      mezzi,
      autisti,
      prodotti,
      listiniPersonalizzati
    }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-dati.json';
    a.click();
  };

  // Dashboard Stats
  const stats = {
    consegneOggi: consegne.filter(c => c.dataConsegna === new Date().toISOString().split('T')[0]).length,
    consegneDaFare: consegne.filter(c => !c.consegnaEffettuata).length,
    mezziDisponibili: mezzi.filter(m => m.stato === 'Disponibile').length,
    autistiAttivi: autisti.filter(a => a.stato === 'Attivo').length
  };

  // Filtra consegne
  const filteredConsegne = consegne.filter(c => 
    c.cliente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.destinatario?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.autista?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Analisi Dati con filtri avanzati
  const analizzaDati = () => {
    let risultati = [...consegne];

    // Applica filtri
    if (filtriAnalisi.autista) {
      risultati = risultati.filter(c => c.autista === filtriAnalisi.autista);
    }
    if (filtriAnalisi.cliente) {
      risultati = risultati.filter(c => c.cliente === filtriAnalisi.cliente);
    }
    if (filtriAnalisi.prodotti.length > 0) {
      risultati = risultati.filter(c => {
        // Cerca nei prodotti ordinati effettivi della consegna
        if (!c.prodottiOrdinati || c.prodottiOrdinati.length === 0) return false;
        
        return filtriAnalisi.prodotti.some(prodottoSelezionato => 
          c.prodottiOrdinati.some(p => 
            p.descrizione?.toLowerCase().includes(prodottoSelezionato.toLowerCase()) ||
            p.codice?.toLowerCase().includes(prodottoSelezionato.toLowerCase())
          )
        );
      });
    }
    if (filtriAnalisi.zona) {
      risultati = risultati.filter(c => 
        c.destinatario?.toLowerCase().includes(filtriAnalisi.zona.toLowerCase()) ||
        c.nListaAbruzzoDist?.toLowerCase().includes(filtriAnalisi.zona.toLowerCase())
      );
    }
    if (filtriAnalisi.dataInizio) {
      risultati = risultati.filter(c => 
        c.dataConsegna >= filtriAnalisi.dataInizio || 
        c.dataConsegnaRichiesta >= filtriAnalisi.dataInizio
      );
    }
    if (filtriAnalisi.dataFine) {
      risultati = risultati.filter(c => 
        c.dataConsegna <= filtriAnalisi.dataFine || 
        c.dataConsegnaRichiesta <= filtriAnalisi.dataFine
      );
    }
    if (filtriAnalisi.statoConsegna) {
      const completata = filtriAnalisi.statoConsegna === 'completata';
      risultati = risultati.filter(c => c.consegnaEffettuata === completata);
    }
    if (filtriAnalisi.giro) {
      risultati = risultati.filter(c => 
        c.giro1 === filtriAnalisi.giro || c.giro2 === filtriAnalisi.giro
      );
    }

    return risultati;
  };

  const risultatiAnalisi = analizzaDati();

  // Statistiche analisi
  const statsAnalisi = {
    totaleConsegne: risultatiAnalisi.length,
    consegneCompletate: risultatiAnalisi.filter(c => c.consegnaEffettuata).length,
    pedaneTotali: risultatiAnalisi.reduce((sum, c) => sum + (parseInt(c.pedaneDaConsegnare) || 0), 0),
    autistiCoinvolti: [...new Set(risultatiAnalisi.map(c => c.autista).filter(Boolean))].length,
    clientiServiti: [...new Set(risultatiAnalisi.map(c => c.cliente).filter(Boolean))].length
  };

  // Raggruppa per autista
  const consegnePerAutista = risultatiAnalisi.reduce((acc, c) => {
    if (!c.autista) return acc;
    if (!acc[c.autista]) {
      acc[c.autista] = {
        autista: c.autista,
        totaleConsegne: 0,
        consegneCompletate: 0,
        pedaneTotali: 0
      };
    }
    acc[c.autista].totaleConsegne++;
    if (c.consegnaEffettuata) acc[c.autista].consegneCompletate++;
    acc[c.autista].pedaneTotali += parseInt(c.pedaneDaConsegnare) || 0;
    return acc;
  }, {});

  // Raggruppa per cliente
  const consegnePerCliente = risultatiAnalisi.reduce((acc, c) => {
    if (!c.cliente) return acc;
    if (!acc[c.cliente]) {
      acc[c.cliente] = {
        cliente: c.cliente,
        totaleConsegne: 0,
        consegneCompletate: 0,
        pedaneTotali: 0
      };
    }
    acc[c.cliente].totaleConsegne++;
    if (c.consegnaEffettuata) acc[c.cliente].consegneCompletate++;
    acc[c.cliente].pedaneTotali += parseInt(c.pedaneDaConsegnare) || 0;
    return acc;
  }, {});

  // Reset filtri
  const resetFiltri = () => {
    setFiltriAnalisi({
      autista: '',
      cliente: '',
      mezzo: '',
      prodotti: [],
      zona: '',
      dataInizio: '',
      dataFine: '',
      statoConsegna: '',
      giro: ''
    });
  };

  // Formatta data
  const formatDate = (isoString) => {
    if (!isoString) return '-';
    const date = new Date(isoString);
    return date.toLocaleString('it-IT', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Formatta data breve (solo giorno)
  const formatDateShort = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('it-IT', { 
      weekday: 'long',
      day: '2-digit', 
      month: 'long', 
      year: 'numeric'
    });
  };

  // Funzione per raggruppare consegne per data e giro
  const organizzaConsegnePerDataEGiro = (consegneList) => {
    // Usa la data di consegna richiesta o effettiva
    const consegneConData = consegneList.map(c => ({
      ...c,
      dataKey: c.dataConsegnaRichiesta || c.dataConsegna || 'Senza data'
    }));

    // Raggruppa per data
    const perData = consegneConData.reduce((acc, consegna) => {
      const dataKey = consegna.dataKey;
      if (!acc[dataKey]) {
        acc[dataKey] = [];
      }
      acc[dataKey].push(consegna);
      return acc;
    }, {});

    // Ordina le date cronologicamente
    const dateOrdinate = Object.keys(perData).sort((a, b) => {
      if (a === 'Senza data') return 1;
      if (b === 'Senza data') return -1;
      return new Date(a) - new Date(b);
    });

    // Per ogni data, raggruppa per giro
    const risultato = {};
    dateOrdinate.forEach(data => {
      const consegneDelGiorno = perData[data];
      
      // Raggruppa per giro
      const perGiro = consegneDelGiorno.reduce((acc, consegna) => {
        const giro = consegna.giro1 || 'Senza giro';
        if (!acc[giro]) {
          acc[giro] = [];
        }
        acc[giro].push(consegna);
        return acc;
      }, {});

      // Ordina i giri (1, 2, 3, poi "Senza giro")
      const giriOrdinati = Object.keys(perGiro).sort((a, b) => {
        if (a === 'Senza giro') return 1;
        if (b === 'Senza giro') return -1;
        return parseInt(a) - parseInt(b);
      });

      // Per ogni giro, ordina per fascia oraria
      const giriConOrari = {};
      giriOrdinati.forEach(giro => {
        giriConOrari[giro] = perGiro[giro].sort((a, b) => {
          const oraA = a.fasciaOrariaRichiesta || a.fasciaOrariaEffettiva || '99:99';
          const oraB = b.fasciaOrariaRichiesta || b.fasciaOrariaEffettiva || '99:99';
          return oraA.localeCompare(oraB);
        });
      });

      risultato[data] = giriConOrari;
    });

    return risultato;
  };

  const consegneOrganizzate = organizzaConsegnePerDataEGiro(filteredConsegne);

  // Toggle espansione data
  const toggleData = (data) => {
    setDateEspanse(prev => ({
      ...prev,
      [data]: !prev[data]
    }));
  };

  // Toggle espansione giro
  const toggleGiro = (dataGiroKey) => {
    setGiriEspansi(prev => ({
      ...prev,
      [dataGiroKey]: !prev[dataGiroKey]
    }));
  };

  // Schermata Login
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Truck className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Gestione Magazzino</h1>
            <p className="text-gray-600 mt-2">Accedi al sistema</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Inserisci username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Inserisci password"
                  required
                />
              </div>
            </div>

            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium transition-colors"
            >
              Accedi
            </button>
          </form>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 text-center mb-2">Credenziali di default:</p>
            <p className="text-xs text-gray-700 text-center font-mono">
              <strong>Username:</strong> admin<br />
              <strong>Password:</strong> admin123
            </p>
          </div>

          <button
            onClick={resetSistema}
            className="w-full mt-4 text-xs text-red-600 hover:text-red-800 underline"
          >
            ⚠️ Reset completo del sistema (cancella tutti i dati)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Truck className="w-8 h-8" />
            Gestione Magazzino e Consegne
          </h1>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{currentUser.nome}</p>
              <p className="text-xs opacity-90">{currentUser.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Esci</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto overflow-x-auto">
          <nav className="flex gap-1 p-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3, show: true },
              { id: 'consegne', label: 'Consegne', icon: Truck, show: true },
              { id: 'gestione-consegne', label: 'Gestione Consegne', icon: Truck, show: currentUser.role === 'Admin' || currentUser.role === 'Operatore Consegne' },
              { id: 'clienti', label: 'Clienti', icon: Users, show: true },
              { id: 'mezzi', label: 'Mezzi', icon: Car, show: true },
              { id: 'autisti', label: 'Autisti', icon: Users, show: true },
              { id: 'prodotti', label: 'Prodotti', icon: Package, show: true },
              { id: 'analisi', label: 'Analisi Dati', icon: BarChart3, show: currentUser.role === 'Admin' },
              { id: 'utenti', label: 'Utenti', icon: Users, show: currentUser.role === 'Admin' }
            ].filter(tab => tab.show).map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4">
        
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
              <div className="flex gap-2">
                <button onClick={caricaDatiEsempio} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  <span className="text-sm">Carica Dati Esempio</span>
                </button>
                <button onClick={handleExportExcel} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  <span className="text-sm">Esporta Dati</span>
                </button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Consegne Oggi</p>
                    <p className="text-3xl font-bold text-gray-800">{stats.consegneOggi}</p>
                  </div>
                  <Calendar className="w-12 h-12 text-blue-500 opacity-20" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Da Consegnare</p>
                    <p className="text-3xl font-bold text-gray-800">{stats.consegneDaFare}</p>
                  </div>
                  <Truck className="w-12 h-12 text-orange-500 opacity-20" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Mezzi Disponibili</p>
                    <p className="text-3xl font-bold text-gray-800">{stats.mezziDisponibili}</p>
                  </div>
                  <Car className="w-12 h-12 text-green-500 opacity-20" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Autisti Attivi</p>
                    <p className="text-3xl font-bold text-gray-800">{stats.autistiAttivi}</p>
                  </div>
                  <Users className="w-12 h-12 text-purple-500 opacity-20" />
                </div>
              </div>
            </div>

            {/* Consegne Recenti */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Consegne Recenti</h3>
              {consegne.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nessuna consegna registrata. Inizia ad aggiungerne!</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                      <tr>
                        <th className="text-left p-3">Cliente</th>
                        <th className="text-left p-3">Data Consegna</th>
                        <th className="text-left p-3">Autista</th>
                        <th className="text-left p-3">Creato da</th>
                        <th className="text-left p-3">Stato</th>
                      </tr>
                    </thead>
                    <tbody>
                      {consegne.slice(0, 5).map(c => (
                        <tr key={c.id} className="border-b hover:bg-gray-50">
                          <td className="p-3 font-medium">{c.cliente}</td>
                          <td className="p-3">{c.dataConsegnaRichiesta}</td>
                          <td className="p-3">{c.autista || '-'}</td>
                          <td className="p-3 text-xs text-gray-600">{c.creatoDA}</td>
                          <td className="p-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              c.consegnaEffettuata ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {c.consegnaEffettuata ? 'Completata' : 'In Attesa'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}



{/* Consegne */}
{activeTab === 'consegne' && (
  <div className="space-y-4">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Gestione Consegne</h2>
        <p className="text-sm text-gray-600 mt-1">Visualizza tutti i dettagli delle consegne</p>
      </div>
      <div className="flex gap-2">
        {canEdit('consegne') && (
          <button 
            onClick={() => openModal('consegna')} 
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nuova Consegna
          </button>
        )}
        <button
          onClick={() => setVistaOrganizzata(!vistaOrganizzata)}
          className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
            vistaOrganizzata 
              ? 'bg-green-600 text-white hover:bg-green-700' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          <Calendar className="w-4 h-4" />
          {vistaOrganizzata ? 'Vista Tabella' : 'Vista Organizzata'}
        </button>
      </div>
    </div>

    {/* Search Bar */}
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Cerca per cliente, destinatario o autista..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    </div>

    {/* Vista Consegne */}
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {!vistaOrganizzata ? (
        // VISTA TABELLA NORMALE
        filteredConsegne.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Nessuna consegna trovata.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-max">
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Data Ordine</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Cliente</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Destinatario</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Prodotti Ordinati</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Pedane da Consegnare</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">N° Lista Abruzzo</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Data Consegna Richiesta</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Fascia Oraria Richiesta</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Pedane Intere</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Autista</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Mezzo</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Giro 1</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Giro 2</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Data Consegna</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Fascia Oraria Effettiva</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">DDT N°</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">DDT Rientrato</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Riscontro Vuoti</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">EPAL Rientrate</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Consegna Effettuata</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Note</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Creato Da</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Creato Il</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Modificato Da</th>
                  <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700">Modificato Il</th>
                  {canEdit('consegne') && (
                    <th className="text-left p-3 whitespace-nowrap font-semibold text-gray-700 sticky right-0 bg-gray-50">Azioni</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredConsegne.map(c => (
                  <tr key={c.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 whitespace-nowrap">{c.dataOrdine || '-'}</td>
                    <td className="p-3 font-medium whitespace-nowrap">{c.cliente || '-'}</td>
                    <td className="p-3 max-w-xs">
                      <div className="truncate" title={c.destinatario}>
                        {c.destinatario || '-'}
                      </div>
                    </td>
                    <td className="p-3">
                      {c.prodottiOrdinati && c.prodottiOrdinati.length > 0 ? (
                        <div className="max-w-xs space-y-1">
                          {c.prodottiOrdinati.map((p, i) => (
                            <div key={i} className="text-xs bg-blue-50 px-2 py-1 rounded border border-blue-100">
                              <div className="font-semibold text-blue-900">{p.codice}</div>
                              <div className="text-gray-700">{p.descrizione}</div>
                              <div className="text-gray-600 mt-0.5">
                                {p.quantita} {p.um} × €{p.prezzoUnitario?.toFixed(2)} = <strong>€{p.totale?.toFixed(2)}</strong>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">Nessun prodotto</span>
                      )}
                    </td>
                    <td className="p-3 whitespace-nowrap text-center">
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded font-medium">
                        {c.pedaneDaConsegnare || '0'}
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap font-mono text-xs">{c.nListaAbruzzoDist || '-'}</td>
                    <td className="p-3 whitespace-nowrap">{c.dataConsegnaRichiesta || '-'}</td>
                    <td className="p-3 whitespace-nowrap">{c.fasciaOrariaRichiesta || '-'}</td>
                    <td className="p-3 whitespace-nowrap text-center">{c.pedaneIntere || '-'}</td>
                    <td className="p-3 whitespace-nowrap">
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                        {c.autista || '-'}
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap text-center">{c.giro1 || '-'}</td>
                    <td className="p-3 whitespace-nowrap text-center">{c.giro2 || '-'}</td>
                    <td className="p-3 whitespace-nowrap">{c.dataConsegna || '-'}</td>
                    <td className="p-3 whitespace-nowrap">{c.fasciaOrariaEffettiva || '-'}</td>
                    <td className="p-3 whitespace-nowrap font-mono text-xs">{c.ddtN || '-'}</td>
                    <td className="p-3 whitespace-nowrap text-center">
                      {c.ddtRientrato !== undefined ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          c.ddtRientrato ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {c.ddtRientrato ? '✓ Sì' : '✗ No'}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="p-3 whitespace-nowrap text-center">{c.riscontroVuoti || '-'}</td>
                    <td className="p-3 whitespace-nowrap text-center">{c.epalRientrate || '-'}</td>
                    <td className="p-3 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        c.consegnaEffettuata ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {c.consegnaEffettuata ? '✓ Effettuata' : '⏳ In Attesa'}
                      </span>
                    </td>
                    <td className="p-3 max-w-xs">
                      <div className="truncate text-xs text-gray-600" title={c.note}>
                        {c.note || '-'}
                      </div>
                    </td>
                    <td className="p-3 text-xs">
                      <div className="text-gray-700 font-medium">{c.creatoDA || '-'}</div>
                    </td>
                    <td className="p-3 text-xs whitespace-nowrap">
                      <div className="text-gray-600">{formatDate(c.creatoIl) || '-'}</div>
                    </td>
                    <td className="p-3 text-xs">
                      {c.modificatoDa ? (
                        <div className="text-gray-700 font-medium">{c.modificatoDa}</div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="p-3 text-xs whitespace-nowrap">
                      {c.modificatoIl ? (
                        <div className="text-gray-600">{formatDate(c.modificatoIl)}</div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    {canEdit('consegne') && (
                      <td className="p-3 whitespace-nowrap sticky right-0 bg-white">
                        <div className="flex gap-2">
                          <button onClick={() => openModal('consegna', c)} className="text-blue-600 hover:text-blue-800">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete('consegna', c.id)} className="text-red-600 hover:text-red-800">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        // VISTA ORGANIZZATA PER DATA E GIRO
        <div className="p-4 space-y-4">
          {Object.keys(consegneOrganizzate).length === 0 ? (
            <p className="text-gray-500 text-center py-8">Nessuna consegna programmata</p>
          ) : (
            Object.entries(consegneOrganizzate).map(([data, giri]) => {
              const dataEspansa = dateEspanse[data];
              const totaleConsegneData = Object.values(giri).reduce((sum, cons) => sum + cons.length, 0);
              
              return (
                <div key={data} className="bg-gray-50 rounded-lg overflow-hidden border border-gray-200">
                  <button
                    onClick={() => toggleData(data)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {dataEspansa ? (
                        <ChevronDown className="w-5 h-5 text-gray-600" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-gray-600" />
                      )}
                      <Calendar className="w-6 h-6 text-blue-600" />
                      <div className="text-left">
                        <h2 className="text-xl font-bold text-gray-800">
                          {formatDateShort(data)}
                        </h2>
                        <p className="text-sm text-gray-500">
                          {totaleConsegneData} {totaleConsegneData === 1 ? 'consegna' : 'consegne'}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      {Object.keys(giri).length} {Object.keys(giri).length === 1 ? 'giro' : 'giri'}
                    </span>
                  </button>

                  {dataEspansa && (
                    <div className="border-t border-gray-200 bg-white">
                      {Object.entries(giri).map(([numeroGiro, consegne]) => {
                        const giroKey = `${data}-${numeroGiro}`;
                        const giroEspanso = giriEspansi[giroKey];
                        
                        return (
                          <div key={giroKey} className="border-b border-gray-100 last:border-b-0">
                            <button
                              onClick={() => toggleGiro(giroKey)}
                              className="w-full px-6 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                {giroEspanso ? (
                                  <ChevronDown className="w-4 h-4 text-gray-500" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-gray-500" />
                                )}
                                <Truck className="w-5 h-5 text-green-600" />
                                <h3 className="text-lg font-semibold text-gray-800">
                                  {numeroGiro === 'Senza giro' ? 'Senza giro' : `${numeroGiro}° Giro`}
                                </h3>
                                <span className="text-xs text-gray-500">
                                  ({consegne.length} {consegne.length === 1 ? 'consegna' : 'consegne'})
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                                  ✓ {consegne.filter(c => c.consegnaEffettuata).length}
                                </span>
                                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">
                                  ⏳ {consegne.filter(c => !c.consegnaEffettuata).length}
                                </span>
                              </div>
                            </button>

                            {giroEspanso && (
                              <div className="px-6 py-3 space-y-3 bg-gray-50">
                                {consegne.map((consegna, idx) => (
                                  <div
                                    key={consegna.id}
                                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                                  >
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                          <span className="font-bold text-gray-700 text-sm">#{idx + 1}</span>
                                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            consegna.consegnaEffettuata 
                                              ? 'bg-green-100 text-green-800' 
                                              : 'bg-yellow-100 text-yellow-800'
                                          }`}>
                                            {consegna.consegnaEffettuata ? '✓ Completata' : '⏳ Da fare'}
                                          </span>
                                        </div>
                                        
                                        <h4 className="font-bold text-gray-900 text-lg mb-2">
                                          {consegna.cliente}
                                        </h4>
                                        
                                        <div className="space-y-1 text-sm text-gray-600 mb-3">
                                          <div className="flex items-start gap-2">
                                            <span className="font-medium text-gray-500 min-w-[100px]">Destinatario:</span>
                                            <span>{consegna.destinatario}</span>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-500 min-w-[100px]">Orario:</span>
                                            <span className="font-medium text-blue-600">
                                              {consegna.fasciaOrariaRichiesta || consegna.fasciaOrariaEffettiva || '-'}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-500 min-w-[100px]">Pedane:</span>
                                            <span className="px-2 py-0.5 bg-orange-100 text-orange-800 rounded font-medium">
                                              {consegna.pedaneDaConsegnare || '0'}
                                            </span>
                                          </div>
                                          {consegna.autista && (
                                            <div className="flex items-center gap-2">
                                              <span className="font-medium text-gray-500 min-w-[100px]">Autista:</span>
                                              <span className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                                                {consegna.autista}
                                              </span>
                                            </div>
                                          )}
                                        </div>

                                        {canEdit('consegne') && (
                                          <div className="flex gap-2 mt-3 pt-3 border-t">
                                            <button
                                              onClick={() => openModal('consegna', consegna)}
                                              className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 flex items-center gap-1"
                                            >
                                              <Edit2 className="w-3 h-3" />
                                              Modifica
                                            </button>
                                            <button
                                              onClick={() => handleDelete('consegna', consegna.id)}
                                              className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 flex items-center gap-1"
                                            >
                                              <Trash2 className="w-3 h-3" />
                                              Elimina
                                            </button>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  </div>
)}


{/* GESTIONE CONSEGNE */}
{activeTab === 'gestione-consegne' && (
  <div className="space-y-4">
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Gestione Consegne Operative</h2>
        <p className="text-sm text-gray-600 mt-1">Traccia consegne e chilometraggio per giro</p>
      </div>
    </div>

    {/* Filtro Data */}
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Data Inizio</label>
          <input
            type="date"
            value={filtriAnalisi.dataInizio || ''}
            onChange={(e) => setFiltriAnalisi({...filtriAnalisi, dataInizio: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Data Fine</label>
          <input
            type="date"
            value={filtriAnalisi.dataFine || ''}
            onChange={(e) => setFiltriAnalisi({...filtriAnalisi, dataFine: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mezzo</label>
          <select
            value={filtriAnalisi.mezzo}
            onChange={(e) => setFiltriAnalisi({...filtriAnalisi, mezzo: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tutti i mezzi</option>
            {mezzi.map(m => (
              <option key={m.id} value={m.targa}>{m.targa} - {m.modello}</option>
            ))}
          </select>
        </div>
      </div>
    </div>

    {(() => {
      // CALCOLO STATISTICHE E PROBLEMI
      const oggi = new Date().toISOString().split('T')[0];
      const periodoInizio = filtriAnalisi.dataInizio || '2020-01-01';
      const periodoFine = filtriAnalisi.dataFine || '2099-12-31';

      // Filtra registri nel periodo
      const registriPeriodo = registriKm.filter(r => 
        r.data >= periodoInizio && 
        r.data <= periodoFine &&
        (!filtriAnalisi.mezzo || r.mezzo === filtriAnalisi.mezzo)
      );

      // Calcola KM totali periodo
      const kmTotaliPeriodo = registriPeriodo.reduce((sum, r) => {
        if (r.kmPartenza && r.kmRientro) {
          return sum + (parseFloat(r.kmRientro) - parseFloat(r.kmPartenza));
        }
        return sum;
      }, 0);

      // Calcola KM oggi
      const kmOggi = registriPeriodo
        .filter(r => r.data === oggi)
        .reduce((sum, r) => {
          if (r.kmPartenza && r.kmRientro) {
            return sum + (parseFloat(r.kmRientro) - parseFloat(r.kmPartenza));
          }
          return sum;
        }, 0);

      // Trova tutti i problemi
      const problemi = [];
      
      // Raggruppa registri per mezzo
      const mezziUnivoci = [...new Set(registriPeriodo.map(r => r.mezzo))];
      
      mezziUnivoci.forEach(mezzo => {
        const registriMezzo = registriPeriodo
          .filter(r => r.mezzo === mezzo)
          .sort((a, b) => new Date(a.data) - new Date(b.data));

        registriMezzo.forEach((registro, index) => {
          // Controlla se mancano dati
          if (!registro.kmPartenza) {
            problemi.push({
              data: registro.data,
              mezzo: registro.mezzo,
              giro: registro.giro,
              tipo: 'mancante-partenza',
              messaggio: '🟡 KM partenza mancante',
              gravita: 2
            });
          }
          
          if (!registro.kmRientro) {
            problemi.push({
              data: registro.data,
              mezzo: registro.mezzo,
              giro: registro.giro,
              tipo: 'mancante-rientro',
              messaggio: '🟡 KM rientro mancante',
              gravita: 2
            });
          }

          // Controlla KM non tracciati o scalati
          if (registro.kmPartenza && index > 0) {
            const registroPrecedente = registriMezzo[index - 1];
            if (registroPrecedente.kmRientro) {
              const differenza = parseFloat(registro.kmPartenza) - parseFloat(registroPrecedente.kmRientro);
              
              if (differenza > 0) {
                // KM non tracciati
                problemi.push({
                  data: registro.data,
                  mezzo: registro.mezzo,
                  giro: registro.giro,
                  tipo: 'non-tracciati',
                  messaggio: `🔴 +${differenza.toFixed(0)} km mancanti`,
                  km: differenza,
                  gravita: 3
                });
              } else if (differenza < 0) {
                // KM scalati (IMPOSSIBILE!)
                problemi.push({
                  data: registro.data,
                  mezzo: registro.mezzo,
                  giro: registro.giro,
                  tipo: 'scalati',
                  messaggio: `🔴 ${differenza.toFixed(0)} km SCALATI ⚠️`,
                  km: Math.abs(differenza),
                  gravita: 4
                });
              }
            }
          }
        });
      });

      // Ordina per gravità e data
      problemi.sort((a, b) => b.gravita - a.gravita || new Date(b.data) - new Date(a.data));

      // Calcola totale KM problematici
      const kmProblematici = problemi
        .filter(p => p.km)
        .reduce((sum, p) => sum + p.km, 0);

      // Consegne oggi
      const consegneOggi = risultatiAnalisi.filter(c => 
        c.dataConsegna === oggi || c.dataConsegnaRichiesta === oggi
      );
      const consegneCompletateOggi = consegneOggi.filter(c => c.consegnaEffettuata).length;

      return (
        <>
          {/* CARD STATISTICHE */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
              <p className="text-xs text-gray-600 uppercase">KM Totali (periodo)</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{kmTotaliPeriodo.toFixed(0)} km</p>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-green-500">
              <p className="text-xs text-gray-600 uppercase">KM Oggi</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{kmOggi.toFixed(0)} km</p>
            </div>

            <div className={`bg-white p-4 rounded-lg shadow-md border-l-4 ${kmProblematici > 0 ? 'border-red-500' : 'border-green-500'}`}>
              <p className="text-xs text-gray-600 uppercase">KM Problematici</p>
              <p className={`text-2xl font-bold mt-1 ${kmProblematici > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {kmProblematici > 0 ? `⚠️ ${kmProblematici.toFixed(0)} km` : '✅ 0 km'}
              </p>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-purple-500">
              <p className="text-xs text-gray-600 uppercase">Consegne Oggi</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{consegneCompletateOggi}/{consegneOggi.length}</p>
            </div>
          </div>

          {/* LISTA PROBLEMI COMPATTA */}
          {problemi.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg shadow-md overflow-hidden">
              <div className="bg-red-600 text-white px-4 py-3 flex items-center gap-2">
                <span className="text-xl">⚠️</span>
                <h3 className="font-bold">PROBLEMI RILEVATI: {problemi.length}</h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-red-100">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Data</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Mezzo</th>
                      <th className="px-4 py-2 text-center font-semibold text-gray-700">Giro</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Problema</th>
                      <th className="px-4 py-2 text-center font-semibold text-gray-700">Azione</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {problemi.map((problema, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          {new Date(problema.data).toLocaleDateString('it-IT')}
                        </td>
                        <td className="px-4 py-3 font-medium">{problema.mezzo}</td>
                        <td className="px-4 py-3 text-center">{problema.giro}</td>
                        <td className="px-4 py-3 font-medium">{problema.messaggio}</td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => {
                              setFiltriAnalisi({
                                ...filtriAnalisi,
                                dataInizio: problema.data,
                                dataFine: problema.data,
                                mezzo: problema.mezzo
                              });
                              setTimeout(() => {
                                const elemento = document.getElementById(`giro-${problema.giro}`);
                                if (elemento) {
                                  elemento.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                  elemento.classList.add('animate-pulse');
                                  setTimeout(() => elemento.classList.remove('animate-pulse'), 3000);
                                }
                              }, 100);
                            }}
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs font-medium"
                          >
                            Vai →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-gray-50 px-4 py-2 text-xs text-gray-600 border-t">
                <strong>Legenda:</strong> 
                🔴 +XX km = Chilometri non tracciati | 
                🔴 -XX km SCALATI = ERRORE (impossibile!) | 
                🟡 = Dato mancante
              </div>
            </div>
          )}
        </>
      );
    })()}

    {/* Lista Giri */}
    <div className="space-y-4">
      {['1', '2', '3'].map(numeroGiro => {
        const consegneGiro = risultatiAnalisi.filter(c => 
          c.giro1 === numeroGiro && 
          (!filtriAnalisi.mezzo || c.mezzo === filtriAnalisi.mezzo)
        );

        if (consegneGiro.length === 0) return null;

        const mezzoGiro = consegneGiro[0]?.mezzo;
        const dataGiro = consegneGiro[0]?.dataConsegna || consegneGiro[0]?.dataConsegnaRichiesta;

        const registroKm = registriKm.find(r => 
          r.giro === numeroGiro && 
          r.mezzo === mezzoGiro && 
          r.data === dataGiro
        );

        let kmNonTracciati = 0;
        let warning = false;
        let ultimoRientro = null;
        let kmScalati = false;

        if (registroKm?.kmPartenza && mezzoGiro && dataGiro) {
          const registriPrecedenti = registriKm
            .filter(r => r.mezzo === mezzoGiro && r.data < dataGiro && r.kmRientro)
            .sort((a, b) => new Date(b.data) - new Date(a.data));
          
          if (registriPrecedenti.length > 0) {
            ultimoRientro = registriPrecedenti[0];
            kmNonTracciati = parseFloat(registroKm.kmPartenza) - parseFloat(ultimoRientro.kmRientro);
            
            if (kmNonTracciati > 0) {
              warning = true;
            } else if (kmNonTracciati < 0) {
              warning = true;
              kmScalati = true;
            }
          }
        }

        const kmPercorsi = registroKm?.kmPartenza && registroKm?.kmRientro 
          ? (parseFloat(registroKm.kmRientro) - parseFloat(registroKm.kmPartenza)).toFixed(0)
          : '---';

        return (
          <div 
            key={numeroGiro} 
            id={`giro-${numeroGiro}`}
            className="bg-white rounded-lg shadow-md overflow-hidden"
          >
            <div className="bg-blue-600 text-white px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Truck className="w-6 h-6" />
                  <div>
                    <h3 className="text-xl font-bold">GIRO {numeroGiro}</h3>
                    <p className="text-sm text-blue-100">
                      {mezzoGiro || 'Mezzo non assegnato'} • {consegneGiro.length} consegne
                    </p>
                  </div>
                </div>
                <div className="bg-blue-700 px-4 py-2 rounded-lg">
                  <p className="text-xs text-blue-200">KM Percorsi</p>
                  <p className="text-2xl font-bold">{kmPercorsi} km</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 border-b p-4">
              <h4 className="font-bold text-gray-800 mb-3">📍 Chilometraggio Giro</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">KM Partenza dal Magazzino</label>
                  <input
                    type="number"
                    value={registroKm?.kmPartenza || ''}
                    onChange={(e) => {
                      const newKm = e.target.value;
                      const existing = registriKm.find(r => 
                        r.giro === numeroGiro && r.mezzo === mezzoGiro && r.data === dataGiro
                      );
                      
                      if (existing) {
                        setRegistriKm(registriKm.map(r => 
                          r.giro === numeroGiro && r.mezzo === mezzoGiro && r.data === dataGiro
                            ? {...r, kmPartenza: newKm}
                            : r
                        ));
                      } else {
                        setRegistriKm([...registriKm, {
                          id: Date.now(),
                          giro: numeroGiro,
                          mezzo: mezzoGiro,
                          data: dataGiro,
                          kmPartenza: newKm,
                          kmRientro: '',
                          operatore: currentUser.username
                        }]);
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="es: 15000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">KM Rientro al Magazzino</label>
                  <input
                    type="number"
                    value={registroKm?.kmRientro || ''}
                    onChange={(e) => {
                      const newKm = e.target.value;
                      const existing = registriKm.find(r => 
                        r.giro === numeroGiro && r.mezzo === mezzoGiro && r.data === dataGiro
                      );
                      
                      if (existing) {
                        setRegistriKm(registriKm.map(r => 
                          r.giro === numeroGiro && r.mezzo === mezzoGiro && r.data === dataGiro
                            ? {...r, kmRientro: newKm}
                            : r
                        ));
                      } else {
                        setRegistriKm([...registriKm, {
                          id: Date.now(),
                          giro: numeroGiro,
                          mezzo: mezzoGiro,
                          data: dataGiro,
                          kmPartenza: '',
                          kmRientro: newKm,
                          operatore: currentUser.username
                        }]);
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="es: 15045"
                  />
                </div>
              </div>

              {warning && (
                <div className="mt-3 bg-red-50 border-l-4 border-red-500 p-4 rounded">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">⚠️</span>
                    <div>
                      {kmScalati ? (
                        <>
                          <p className="font-bold text-red-700 text-lg">
                            {Math.abs(kmNonTracciati).toFixed(0)} KM SCALATI - ERRORE!
                          </p>
                          <p className="text-sm text-red-600 mt-1">
                            ⚠️ IMPOSSIBILE: Il contachilometri non può tornare indietro!
                          </p>
                          <p className="text-sm text-red-600">
                            Ultimo rientro: <strong>{ultimoRientro.kmRientro} km</strong> → 
                            Partenza attuale: <strong>{registroKm.kmPartenza} km</strong>
                          </p>
                          <p className="text-sm text-red-600 mt-1">
                            💡 Controlla se hai invertito i dati o se il mezzo è cambiato.
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="font-bold text-red-700 text-lg">
                            {kmNonTracciati.toFixed(0)} KM NON TRACCIATI
                          </p>
                          <p className="text-sm text-red-600 mt-1">
                            Ultimo rientro del mezzo {mezzoGiro}: <strong>{ultimoRientro.kmRientro} km</strong> il {new Date(ultimoRientro.data).toLocaleDateString('it-IT')}
                          </p>
                          <p className="text-sm text-red-600">
                            Partenza attuale: <strong>{registroKm.kmPartenza} km</strong>
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="divide-y">
              {consegneGiro.map(consegna => (
                <div key={consegna.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="flex items-center pt-1">
                      <input
                        type="checkbox"
                        checked={consegna.consegnaEffettuata}
                        onChange={(e) => {
                          const updated = consegne.map(c => 
                            c.id === consegna.id 
                              ? {...c, consegnaEffettuata: e.target.checked}
                              : c
                          );
                          setConsegne(updated);
                        }}
                        className="w-6 h-6 text-green-600 rounded focus:ring-2 focus:ring-green-500 cursor-pointer"
                      />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-gray-900 text-lg">{consegna.cliente}</h4>
                          <p className="text-sm text-gray-600 mt-1">{consegna.destinatario}</p>
                          <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                            <span><strong>Autista:</strong> {consegna.autista || 'Non assegnato'}</span>
                            <span><strong>Pedane:</strong> {consegna.pedaneDaConsegnare}</span>
                            <span><strong>Orario:</strong> {consegna.fasciaOrariaRichiesta || 'Da definire'}</span>
                          </div>
                        </div>

                        <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${
                          consegna.consegnaEffettuata 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {consegna.consegnaEffettuata ? '✓ Completata' : '⏳ Da fare'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => openModal('consegna', consegna)}
                      className="px-3 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                      title="Modifica consegna"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {risultatiAnalisi.length === 0 && (
        <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
          <Truck className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg">Nessuna consegna trovata per i filtri selezionati</p>
        </div>
      )}
    </div>
  </div>
)}



        {/* Clienti */}
        {activeTab === 'clienti' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Anagrafica Clienti</h2>
              {canEdit('clienti') && (
                <button onClick={() => openModal('cliente')} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Nuovo Cliente
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {clienti.map(c => (
                <div key={c.id} className="bg-white p-4 rounded-lg shadow-md">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-lg text-gray-800">{c.ragioneSociale}</h3>
                    {canEdit('clienti') && (
                      <div className="flex gap-2">
                        <button onClick={() => openModal('cliente', c)} className="text-blue-600 hover:text-blue-800">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete('cliente', c.id)} className="text-red-600 hover:text-red-800">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{c.indirizzo}</p>
                  <p className="text-sm text-gray-600">{c.telefono}</p>
                  <p className="text-sm text-gray-600">{c.email}</p>
                  {c.listinoPers && (
                    <span className="inline-block mt-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                      Listino personalizzato
                    </span>
                  )}
                </div>
              ))}
              {clienti.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">
                  Nessun cliente registrato. Aggiungi il primo!
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mezzi */}
        {activeTab === 'mezzi' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Anagrafica Mezzi</h2>
              {canEdit('mezzi') && (
                <button onClick={() => openModal('mezzo')} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Nuovo Mezzo
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mezzi.map(m => (
                <div key={m.id} className="bg-white p-4 rounded-lg shadow-md">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{m.targa}</h3>
                      <p className="text-sm text-gray-600">{m.modello}</p>
                    </div>
                    {canEdit('mezzi') && (
                      <div className="flex gap-2">
                        <button onClick={() => openModal('mezzo', m)} className="text-blue-600 hover:text-blue-800">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete('mezzo', m.id)} className="text-red-600 hover:text-red-800">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">Portata: {m.portata} kg</p>
                  <span className={`inline-block mt-2 text-xs px-2 py-1 rounded ${
                    m.stato === 'Disponibile' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {m.stato}
                  </span>
                </div>
              ))}
              {mezzi.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">
                  Nessun mezzo registrato. Aggiungi il primo!
                </div>
              )}
            </div>
          </div>
        )}

        {/* Autisti */}
        {activeTab === 'autisti' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Anagrafica Autisti</h2>
              {canEdit('autisti') && (
                <button onClick={() => openModal('autista')} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Nuovo Autista
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {autisti.map(a => (
                <div key={a.id} className="bg-white p-4 rounded-lg shadow-md">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{a.nome} {a.cognome}</h3>
                      <p className="text-sm text-gray-600">{a.telefono}</p>
                    </div>
                    {canEdit('autisti') && (
                      <div className="flex gap-2">
                        <button onClick={() => openModal('autista', a)} className="text-blue-600 hover:text-blue-800">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete('autista', a.id)} className="text-red-600 hover:text-red-800">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">Patente: {a.patente}</p>
                  <p className="text-sm text-gray-600">Scadenza: {a.scadenzaPatente}</p>
                  <span className={`inline-block mt-2 text-xs px-2 py-1 rounded ${
                    a.stato === 'Attivo' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {a.stato}
                  </span>
                </div>
              ))}
              {autisti.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">
                  Nessun autista registrato. Aggiungi il primo!
                </div>
              )}
            </div>
          </div>
        )}

        {/* Prodotti */}
        {activeTab === 'prodotti' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Inventario Prodotti</h2>
              {canEdit('prodotti') && (
                <button onClick={() => openModal('prodotto')} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Nuovo Prodotto
                </button>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {prodotti.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nessun prodotto in inventario.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                      <tr>
                        <th className="text-left p-3">Codice</th>
                        <th className="text-left p-3">Descrizione</th>
                        <th className="text-left p-3">Categoria</th>
                        <th className="text-left p-3">Quantità</th>
                        <th className="text-left p-3">Prezzo Base</th>
                        <th className="text-left p-3">U.M.</th>
                        {canEdit('prodotti') && <th className="text-left p-3">Azioni</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {prodotti.map(p => (
                        <tr key={p.id} className="border-b hover:bg-gray-50">
                          <td className="p-3 font-medium">{p.codice}</td>
                          <td className="p-3">{p.descrizione}</td>
                          <td className="p-3">{p.categoria}</td>
                          <td className="p-3">{p.quantita}</td>
                          <td className="p-3">€ {parseFloat(p.prezzoBase || 0).toFixed(2)}</td>
                          <td className="p-3">{p.um}</td>
                          {canEdit('prodotti') && (
                            <td className="p-3">
                              <div className="flex gap-2">
                                <button onClick={() => openModal('prodotto', p)} className="text-blue-600 hover:text-blue-800">
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDelete('prodotto', p.id)} className="text-red-600 hover:text-red-800">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Gestione Utenti (Solo Admin) */}
        {activeTab === 'utenti' && currentUser.role === 'Admin' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Gestione Utenti</h2>
              <button onClick={() => openModal('user')} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Nuovo Utente
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b-2 border-gray-200">
                    <tr>
                      <th className="text-left p-3">Username</th>
                      <th className="text-left p-3">Nome</th>
                      <th className="text-left p-3">Ruolo</th>
                      <th className="text-left p-3">Creato il</th>
                      <th className="text-left p-3">Azioni</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-medium">{u.username}</td>
                        <td className="p-3">{u.nome}</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            u.role === 'Admin' ? 'bg-red-100 text-red-800' :
                            u.role === 'Operatore' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-3">{formatDate(u.createdAt)}</td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <button onClick={() => openModal('user', u)} className="text-blue-600 hover:text-blue-800">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            {u.id !== 1 && (
                              <button onClick={() => handleDelete('user', u.id)} className="text-red-600 hover:text-red-800">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-bold text-blue-900 mb-2">Informazioni sui Ruoli</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li><strong>Admin:</strong> Accesso completo a tutte le funzionalità</li>
                <li><strong>Operatore:</strong> Può gestire consegne, clienti, mezzi e autisti. Non può modificare prodotti</li>
                <li><strong>Utente Base:</strong> Solo visualizzazione, nessuna modifica possibile</li>
              </ul>
            </div>
          </div>
        )}

        {/* Analisi Dati (Solo Admin) */}
        {activeTab === 'analisi' && currentUser.role === 'Admin' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Analisi Dati Avanzata</h2>
              <button 
                onClick={resetFiltri}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Reset Filtri
              </button>
            </div>

            {/* Pannello Filtri */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Search className="w-5 h-5" />
                Filtri di Ricerca
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Filtro Autista */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Autista</label>
                  <select
                    value={filtriAnalisi.autista}
                    onChange={(e) => setFiltriAnalisi({...filtriAnalisi, autista: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Tutti gli autisti</option>
                    {autisti.map(a => (
                      <option key={a.id} value={`${a.nome} ${a.cognome}`}>
                        {a.nome} {a.cognome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Mezzo</label>
                   <select
                  value={formData.mezzo || ''}
                   onChange={(e) => setFormData({...formData, mezzo: e.target.value})}
                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                 <option value="">Seleziona mezzo</option>
                   {mezzi.map(m => (
                   <option key={m.id} value={m.targa}>
                  {m.targa} - {m.modello} ({m.stato})
                   </option>
                  ))}
                  </select>
                 </div>

                {/* Filtro Cliente */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                  <select
                    value={filtriAnalisi.cliente}
                    onChange={(e) => setFiltriAnalisi({...filtriAnalisi, cliente: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Tutti i clienti</option>
                    {clienti.map(c => (
                      <option key={c.id} value={c.ragioneSociale}>
                        {c.ragioneSociale}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtro Prodotti - Selezione Multipla */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prodotti ({filtriAnalisi.prodotti.length} selezionati)
                  </label>
                  <select
                    multiple
                    value={filtriAnalisi.prodotti}
                    onChange={(e) => {
                      const selected = Array.from(e.target.selectedOptions, option => option.value);
                      setFiltriAnalisi({...filtriAnalisi, prodotti: selected});
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                  >
                    {prodotti.map(p => (
                      <option key={p.id} value={p.descrizione}>
                        {p.codice} - {p.descrizione}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Tieni premuto Ctrl (Cmd su Mac) per selezionare più prodotti
                  </p>
                </div>

                {/* Filtro Zona */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Zona/Destinazione</label>
                  <input
                    type="text"
                    value={filtriAnalisi.zona}
                    onChange={(e) => setFiltriAnalisi({...filtriAnalisi, zona: e.target.value})}
                    placeholder="es: Roma, Abruzzo"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Data Inizio */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data Inizio</label>
                  <input
                    type="date"
                    value={filtriAnalisi.dataInizio}
                    onChange={(e) => setFiltriAnalisi({...filtriAnalisi, dataInizio: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Data Fine */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data Fine</label>
                  <input
                    type="date"
                    value={filtriAnalisi.dataFine}
                    onChange={(e) => setFiltriAnalisi({...filtriAnalisi, dataFine: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Filtro Stato */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stato Consegna</label>
                  <select
                    value={filtriAnalisi.statoConsegna}
                    onChange={(e) => setFiltriAnalisi({...filtriAnalisi, statoConsegna: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Tutti gli stati</option>
                    <option value="completata">Completata</option>
                    <option value="in_attesa">In Attesa</option>
                  </select>
                </div>

                {/* Filtro Giro */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Giro</label>
                  <input
                    type="text"
                    value={filtriAnalisi.giro}
                    onChange={(e) => setFiltriAnalisi({...filtriAnalisi, giro: e.target.value})}
                    placeholder="es: 1, 2, A, B"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600 flex-wrap">
                <span className="font-medium">Filtri attivi:</span>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {Object.entries(filtriAnalisi).filter(([key, value]) => 
                    key === 'prodotti' ? value.length > 0 : value
                  ).length} filtri
                </span>
                {filtriAnalisi.prodotti.length > 0 && (
                  <span className="text-xs text-gray-500">
                    Prodotti: {filtriAnalisi.prodotti.join(', ')}
                  </span>
                )}
              </div>
            </div>

            {/* Statistiche Generali */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-md">
                <p className="text-sm opacity-90">Consegne Trovate</p>
                <p className="text-3xl font-bold mt-2">{statsAnalisi.totaleConsegne}</p>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-md">
                <p className="text-sm opacity-90">Completate</p>
                <p className="text-3xl font-bold mt-2">{statsAnalisi.consegneCompletate}</p>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-md">
                <p className="text-sm opacity-90">Pedane Totali</p>
                <p className="text-3xl font-bold mt-2">{statsAnalisi.pedaneTotali}</p>
              </div>

              <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-md">
                <p className="text-sm opacity-90">Autisti Coinvolti</p>
                <p className="text-3xl font-bold mt-2">{statsAnalisi.autistiCoinvolti}</p>
              </div>

              <div className="bg-gradient-to-br from-pink-500 to-pink-600 text-white p-6 rounded-lg shadow-md">
                <p className="text-sm opacity-90">Clienti Serviti</p>
                <p className="text-3xl font-bold mt-2">{statsAnalisi.clientiServiti}</p>
              </div>
            </div>

            {/* Analisi per Autista */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Performance per Autista</h3>
              {Object.keys(consegnePerAutista).length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nessun dato disponibile con i filtri selezionati</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                      <tr>
                        <th className="text-left p-3">Autista</th>
                        <th className="text-left p-3">Totale Consegne</th>
                        <th className="text-left p-3">Completate</th>
                        <th className="text-left p-3">Pedane Totali</th>
                        <th className="text-left p-3">Tasso Completamento</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.values(consegnePerAutista)
                        .sort((a, b) => b.totaleConsegne - a.totaleConsegne)
                        .map((stat, idx) => (
                          <tr key={idx} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-medium">{stat.autista}</td>
                            <td className="p-3">{stat.totaleConsegne}</td>
                            <td className="p-3">{stat.consegneCompletate}</td>
                            <td className="p-3">{stat.pedaneTotali}</td>
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-green-600 h-2 rounded-full"
                                    style={{ width: `${(stat.consegneCompletate / stat.totaleConsegne * 100)}%` }}
                                  ></div>
                                </div>
                                <span className="text-xs font-medium">
                                  {Math.round(stat.consegneCompletate / stat.totaleConsegne * 100)}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Analisi per Cliente */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Consegne per Cliente</h3>
              {Object.keys(consegnePerCliente).length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nessun dato disponibile con i filtri selezionati</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                      <tr>
                        <th className="text-left p-3">Cliente</th>
                        <th className="text-left p-3">Totale Consegne</th>
                        <th className="text-left p-3">Completate</th>
                        <th className="text-left p-3">Pedane Totali</th>
                        <th className="text-left p-3">Tasso Completamento</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.values(consegnePerCliente)
                        .sort((a, b) => b.totaleConsegne - a.totaleConsegne)
                        .map((stat, idx) => (
                          <tr key={idx} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-medium">{stat.cliente}</td>
                            <td className="p-3">{stat.totaleConsegne}</td>
                            <td className="p-3">{stat.consegneCompletate}</td>
                            <td className="p-3">{stat.pedaneTotali}</td>
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-blue-600 h-2 rounded-full"
                                    style={{ width: `${(stat.consegneCompletate / stat.totaleConsegne * 100)}%` }}
                                  ></div>
                                </div>
                                <span className="text-xs font-medium">
                                  {Math.round(stat.consegneCompletate / stat.totaleConsegne * 100)}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Dettaglio Consegne Filtrate */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Dettaglio Consegne Filtrate</h3>
              {risultatiAnalisi.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nessuna consegna trovata con i filtri selezionati</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                      <tr>
                        <th className="text-left p-3">Data</th>
                        <th className="text-left p-3">Cliente</th>
                        <th className="text-left p-3">Destinatario</th>
                        <th className="text-left p-3">Autista</th>
                        <th className="text-left p-3">Pedane</th>
                        <th className="text-left p-3">Giro</th>
                        <th className="text-left p-3">Stato</th>
                      </tr>
                    </thead>
                    <tbody>
                      {risultatiAnalisi.map(c => (
                        <tr key={c.id} className="border-b hover:bg-gray-50">
                          <td className="p-3">{c.dataConsegnaRichiesta || c.dataConsegna || '-'}</td>
                          <td className="p-3 font-medium">{c.cliente}</td>
                          <td className="p-3">{c.destinatario}</td>
                          <td className="p-3">{c.autista || '-'}</td>
                          <td className="p-3">{c.mezzo || '-'}</td>
                          <td className="p-3">{c.pedaneDaConsegnare || '-'}</td>
                          <td className="p-3">{c.giro1 || c.giro2 || '-'}</td>
                          <td className="p-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              c.consegnaEffettuata ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {c.consegnaEffettuata ? 'Completata' : 'In Attesa'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-bold text-blue-900 mb-2">💡 Come usare l'Analisi Dati</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Combina più filtri per analisi dettagliate (es: Autista + Zona + Periodo)</li>
                <li>• Usa il campo "Prodotto" per cercare nelle note e nei clienti</li>
                <li>• Il "Tasso Completamento" mostra l'efficienza per autista/cliente</li>
                <li>• Resetta i filtri per tornare alla vista completa</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">
                {editingItem ? 'Modifica' : 'Nuova'} {
                  modalType === 'consegna' ? 'Consegna' :
                  modalType === 'cliente' ? 'Cliente' :
                  modalType === 'mezzo' ? 'Mezzo' :
                  modalType === 'autista' ? 'Autista' :
                  modalType === 'prodotto' ? 'Prodotto' :
                  'Utente'
                }
              </h3>
              <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Form Consegna */}
              {modalType === 'consegna' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Data Ordine</label>
                      <input
                        type="date"
                        value={formData.dataOrdine || ''}
                        onChange={(e) => setFormData({...formData, dataOrdine: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cliente *</label>
                      <div className="flex gap-2">
                        <select
                          value={formData.cliente || ''}
                          onChange={(e) => setFormData({...formData, cliente: e.target.value})}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          required
                        >
                          <option value="">Seleziona cliente...</option>
                          {clienti.map(c => (
                            <option key={c.id} value={c.ragioneSociale}>{c.ragioneSociale}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            closeModal();
                            setTimeout(() => openModal('cliente'), 100);
                          }}
                          className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-1 whitespace-nowrap"
                          title="Crea nuovo cliente"
                        >
                          <Plus className="w-4 h-4" />
                          <span className="text-sm">Nuovo</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Destinatario</label>
                      <input
                        type="text"
                        value={formData.destinatario || ''}
                        onChange={(e) => setFormData({...formData, destinatario: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pedane da Consegnare</label>
                      <input
                        type="text"
                        value={formData.pedaneDaConsegnare || ''}
                        onChange={(e) => setFormData({...formData, pedaneDaConsegnare: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">N. Lista Abruzzo Dist.</label>
                      <input
                        type="text"
                        value={formData.nListaAbruzzoDist || ''}
                        onChange={(e) => setFormData({...formData, nListaAbruzzoDist: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Data Consegna Richiesta</label>
                      <input
                        type="date"
                        value={formData.dataConsegnaRichiesta || ''}
                        onChange={(e) => setFormData({...formData, dataConsegnaRichiesta: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fascia Oraria Richiesta</label>
                      <input
                        type="text"
                        value={formData.fasciaOrariaRichiesta || ''}
                        onChange={(e) => setFormData({...formData, fasciaOrariaRichiesta: e.target.value})}
                        placeholder="es: 09:00-12:00"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pedane Intere</label>
                      <input
                        type="text"
                        value={formData.pedaneIntere || ''}
                        onChange={(e) => setFormData({...formData, pedaneIntere: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Autista</label>
                      <select
                        value={formData.autista || ''}
                        onChange={(e) => setFormData({...formData, autista: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Seleziona autista</option>
                        {autisti.map(a => (
                          <option key={a.id} value={`${a.nome} ${a.cognome}`}>{a.nome} {a.cognome}</option>
                        ))}
                      </select>
                    </div>

                    <div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Mezzo</label>
  <select
    value={formData.mezzo || ''}
    onChange={(e) => setFormData({...formData, mezzo: e.target.value})}
    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
  >
    <option value="">Seleziona mezzo</option>
    {mezzi.map(m => (
      <option key={m.id} value={m.targa}>
        {m.targa} - {m.modello} ({m.stato})
      </option>
    ))}
  </select>
</div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Giro</label>
                      <select
                        value={formData.giro1 || ''}
                        onChange={(e) => setFormData({...formData, giro1: e.target.value, giro2: ''})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Seleziona giro</option>
                        <option value="1">Giro 1</option>
                        <option value="2">Giro 2</option>
                        <option value="3">Giro 3</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">2° Giro</label>
                      <input
                        type="text"
                        value={formData.giro2 || ''}
                        onChange={(e) => setFormData({...formData, giro2: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Data Consegna Effettiva</label>
                      <input
                        type="date"
                        value={formData.dataConsegna || ''}
                        onChange={(e) => setFormData({...formData, dataConsegna: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fascia Oraria Effettiva</label>
                      <input
                        type="text"
                        value={formData.fasciaOrariaEffettiva || ''}
                        onChange={(e) => setFormData({...formData, fasciaOrariaEffettiva: e.target.value})}
                        placeholder="es: 10:30-11:00"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">DDT N.</label>
                      <input
                        type="text"
                        value={formData.ddtN || ''}
                        onChange={(e) => setFormData({...formData, ddtN: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Riscontro Vuoti</label>
                      <input
                        type="text"
                        value={formData.riscontroVuoti || ''}
                        onChange={(e) => setFormData({...formData, riscontroVuoti: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">EPAL Rientrate</label>
                      <input
                        type="text"
                        value={formData.epalRientrate || ''}
                        onChange={(e) => setFormData({...formData, epalRientrate: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                  </div>

                  {/* SEZIONE PRODOTTI ORDINATI */}
                  <div className="col-span-full border-t pt-4 mt-4">
                    <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <Package className="w-5 h-5" />
                      Prodotti Ordinati
                    </h4>

                    {/* Aggiungi Prodotto */}
                    <div className="bg-gray-50 p-4 rounded-lg mb-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Seleziona Prodotto</label>
                          <select
                            value={tempProdotto.prodottoId}
                            onChange={(e) => setTempProdotto({...tempProdotto, prodottoId: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">-- Seleziona prodotto --</option>
                            {prodotti.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.codice} - {p.descrizione} (€{p.prezzoBase}/{p.um})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Quantità</label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={tempProdotto.quantita}
                              onChange={(e) => setTempProdotto({...tempProdotto, quantita: e.target.value})}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                              type="button"
                              onClick={aggiungiProdottoConsegna}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-1"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Lista Prodotti Ordinati */}
                    {formData.prodottiOrdinati && formData.prodottiOrdinati.length > 0 ? (
                      <div className="border rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-100">
                            <tr>
                              <th className="text-left p-2">Codice</th>
                              <th className="text-left p-2">Prodotto</th>
                              <th className="text-right p-2">Quantità</th>
                              <th className="text-right p-2">Prezzo</th>
                              <th className="text-right p-2">Totale</th>
                              <th className="text-center p-2">Azioni</th>
                            </tr>
                          </thead>
                          <tbody>
                            {formData.prodottiOrdinati.map((item, index) => (
                              <tr key={index} className="border-t">
                                <td className="p-2 font-mono text-xs">{item.codice}</td>
                                <td className="p-2">{item.descrizione}</td>
                                <td className="p-2 text-right">{item.quantita} {item.um}</td>
                                <td className="p-2 text-right">€ {item.prezzoUnitario.toFixed(2)}</td>
                                <td className="p-2 text-right font-medium">€ {item.totale.toFixed(2)}</td>
                                <td className="p-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => rimuoviProdottoConsegna(index)}
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="bg-gray-50 font-bold">
                            <tr>
                              <td colSpan="4" className="p-2 text-right">TOTALE ORDINE:</td>
                              <td className="p-2 text-right text-lg">
                                € {formData.prodottiOrdinati.reduce((sum, item) => sum + item.totale, 0).toFixed(2)}
                              </td>
                              <td></td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500 border border-dashed rounded-lg">
                        Nessun prodotto aggiunto. Seleziona i prodotti dall'elenco sopra.
                      </div>
                    )}
                  </div>

                  <div className="col-span-full flex items-center gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.ddtRientrato || false}
                        onChange={(e) => setFormData({...formData, ddtRientrato: e.target.checked})}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">DDT Rientrato</span>
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.consegnaEffettuata || false}
                        onChange={(e) => setFormData({...formData, consegnaEffettuata: e.target.checked})}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Consegna Effettuata</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
                    <textarea
                      value={formData.note || ''}
                      onChange={(e) => setFormData({...formData, note: e.target.value})}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    ></textarea>
                  </div>

                  {editingItem && (
                    <div className="bg-gray-50 p-3 rounded-lg text-xs text-gray-600">
                      <p><strong>Creato da:</strong> {formData.creatoDA} il {formatDate(formData.creatoIl)}</p>
                      {formData.modificatoDa && (
                        <p><strong>Ultima modifica:</strong> {formData.modificatoDa} il {formatDate(formData.modificatoIl)}</p>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* Form Cliente */}
              {modalType === 'cliente' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ragione Sociale *</label>
                    <input
                      type="text"
                      value={formData.ragioneSociale || ''}
                      onChange={(e) => setFormData({...formData, ragioneSociale: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Indirizzo</label>
                    <input
                      type="text"
                      value={formData.indirizzo || ''}
                      onChange={(e) => setFormData({...formData, indirizzo: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Telefono</label>
                      <input
                        type="tel"
                        value={formData.telefono || ''}
                        onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={formData.email || ''}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Listino Personalizzato</label>
                    <p className="text-xs text-gray-500 mb-2">Carica un file Excel con i prodotti e prezzi personalizzati</p>
                    <input
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setFormData({...formData, listinoPers: file.name});
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    {formData.listinoPers && (
                      <p className="text-sm text-green-600 mt-1">✓ {formData.listinoPers}</p>
                    )}
                  </div>
                </>
              )}

              {/* Form Mezzo */}
              {modalType === 'mezzo' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Targa *</label>
                      <input
                        type="text"
                        value={formData.targa || ''}
                        onChange={(e) => setFormData({...formData, targa: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Modello</label>
                      <input
                        type="text"
                        value={formData.modello || ''}
                        onChange={(e) => setFormData({...formData, modello: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Portata (kg)</label>
                      <input
                        type="number"
                        value={formData.portata || ''}
                        onChange={(e) => setFormData({...formData, portata: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Stato</label>
                      <select
                        value={formData.stato || 'Disponibile'}
                        onChange={(e) => setFormData({...formData, stato: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Disponibile">Disponibile</option>
                        <option value="In manutenzione">In manutenzione</option>
                        <option value="Fuori servizio">Fuori servizio</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* Form Autista */}
              {modalType === 'autista' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                      <input
                        type="text"
                        value={formData.nome || ''}
                        onChange={(e) => setFormData({...formData, nome: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cognome *</label>
                      <input
                        type="text"
                        value={formData.cognome || ''}
                        onChange={(e) => setFormData({...formData, cognome: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Telefono</label>
                      <input
                        type="tel"
                        value={formData.telefono || ''}
                        onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Patente</label>
                      <input
                        type="text"
                        value={formData.patente || ''}
                        onChange={(e) => setFormData({...formData, patente: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Scadenza Patente</label>
                      <input
                        type="date"
                        value={formData.scadenzaPatente || ''}
                        onChange={(e) => setFormData({...formData, scadenzaPatente: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Stato</label>
                      <select
                        value={formData.stato || 'Attivo'}
                        onChange={(e) => setFormData({...formData, stato: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Attivo">Attivo</option>
                        <option value="Non disponibile">Non disponibile</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* Form Prodotto */}
              {modalType === 'prodotto' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Codice Prodotto *</label>
                      <input
                        type="text"
                        value={formData.codice || ''}
                        onChange={(e) => setFormData({...formData, codice: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                      <input
                        type="text"
                        value={formData.categoria || ''}
                        onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Descrizione *</label>
                    <input
                      type="text"
                      value={formData.descrizione || ''}
                      onChange={(e) => setFormData({...formData, descrizione: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantità</label>
                      <input
                        type="number"
                        value={formData.quantita || 0}
                        onChange={(e) => setFormData({...formData, quantita: parseFloat(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Prezzo Base (€)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.prezzoBase || 0}
                        onChange={(e) => setFormData({...formData, prezzoBase: parseFloat(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Unità di Misura</label>
                      <input
                        type="text"
                        value={formData.um || ''}
                        onChange={(e) => setFormData({...formData, um: e.target.value})}
                        placeholder="es: pz, kg, lt"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Form Utente */}
              {modalType === 'user' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
                      <input
                        type="text"
                        value={formData.username || ''}
                        onChange={(e) => setFormData({...formData, username: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                      <input
                        type="password"
                        value={formData.password || ''}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo *</label>
                      <input
                        type="text"
                        value={formData.nome || ''}
                        onChange={(e) => setFormData({...formData, nome: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Ruolo *</label>
                      <select
                        value={formData.role || 'Operatore'}
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="Admin">Admin</option>
                        <option value="Operatore">Operatore</option>
                        <option value="Operatore Consegne">Operatore Consegne</option>
                        <option value="Utente Base">Utente Base</option>
                      </select>
                    </div>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
                    <strong>Nota:</strong> Assicurati di comunicare username e password all'utente in modo sicuro.
                  </div>
                </>
              )}
            </div>

            <div className="border-t p-4 flex justify-end gap-2">
              <button
                onClick={closeModal}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Annulla
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Salva
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestioneMagazzino;