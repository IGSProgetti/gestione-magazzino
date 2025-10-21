import React from 'react';
import DataGrid from 'react-data-grid';
import 'react-data-grid/lib/styles.css';
import { Plus, Trash2, Edit2 } from 'lucide-react';

// Componente per la griglia modificabile delle consegne
const ConsegneInlineGrid = ({ 
  consegne, 
  setConsegne, 
  currentUser, 
  canEdit,
  openModal,
  handleDelete 
}) => {
  // Funzione per gestire le modifiche alle celle
  const onGridRowsUpdated = ({ fromRow, toRow, updated }) => {
    const updatedConsegne = [...consegne];
    for (let i = fromRow; i <= toRow; i++) {
      updatedConsegne[i] = { 
        ...updatedConsegne[i], 
        ...updated,
        modificatoDa: currentUser.username, 
        modificatoIl: new Date().toISOString()
      };
    }
    setConsegne(updatedConsegne);
  };

  // Definizione delle colonne
  const columns = [
    { 
      key: 'actions', 
      name: 'Azioni', 
      width: 100,
      renderCell: ({ row }) => (
        <div className="flex space-x-2">
          <button 
            onClick={() => openModal('consegna', row)}
            className="text-blue-500 hover:text-blue-700"
            title="Modifica Dettagli"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button 
            onClick={() => handleDelete('consegna', row.id)}
            className="text-red-500 hover:text-red-700"
            title="Elimina Consegna"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )
    },
    { key: 'id', name: 'ID', width: 50 },
    { key: 'dataOrdine', name: 'Data Ordine', editable: true, width: 120 },
    { key: 'cliente', name: 'Cliente', editable: true, width: 200 },
    { key: 'destinatario', name: 'Destinatario', editable: true, width: 250 },
    { key: 'pedaneDaConsegnare', name: 'Pedane da Consegnare', editable: true, width: 100 },
    { key: 'nListaAbruzzoDist', name: 'N Lista Abruzzo Dist', editable: true, width: 150 },
    { key: 'dataConsegnaRichiesta', name: 'Data Consegna Richiesta', editable: true, width: 150 },
    { key: 'fasciaOrariaRichiesta', name: 'Fascia Oraria Richiesta', editable: true, width: 150 },
    { key: 'pedaneIntere', name: 'Pedane Intere', editable: true, width: 100 },
    { key: 'autista', name: 'Autista', editable: true, width: 150 },
    { key: 'giro1', name: 'Giro 1', editable: true, width: 80 },
    { key: 'giro2', name: 'Giro 2', editable: true, width: 80 },
    { key: 'dataConsegna', name: 'Data Consegna', editable: true, width: 120 },
    { key: 'fasciaOrariaEffettiva', name: 'Fascia Oraria Effettiva', editable: true, width: 150 },
    { key: 'ddtN', name: 'DDT N', editable: true, width: 100 },
    { 
      key: 'ddtRientrato', 
      name: 'DDT Rientrato', 
      width: 100,
      renderCell: ({ row, column, onRowChange }) => (
        <input 
          type="checkbox"
          checked={row[column.key] === true || row[column.key] === 'Sì'}
          onChange={(e) => {
            const newValue = e.target.checked ? 'Sì' : 'No';
            onRowChange({...row, [column.key]: newValue});
          }}
          className="form-checkbox h-5 w-5 text-blue-600"
        />
      )
    },
    { key: 'riscontroVuoti', name: 'Riscontro Vuoti', editable: true, width: 100 },
    { key: 'epalRientrate', name: 'Epal Rientrate', editable: true, width: 100 },
    { 
      key: 'consegnaEffettuata', 
      name: 'Consegna Effettuata', 
      width: 100,
      renderCell: ({ row, column, onRowChange }) => (
        <input 
          type="checkbox"
          checked={row[column.key] === true || row[column.key] === 'Sì'}
          onChange={(e) => {
            const newValue = e.target.checked ? 'Sì' : 'No';
            onRowChange({...row, [column.key]: newValue});
          }}
          className="form-checkbox h-5 w-5 text-blue-600"
        />
      )
    },
    { key: 'note', name: 'Note', editable: true, width: 300 },
    { key: 'creatoDA', name: 'Creato Da', width: 100 },
    { key: 'creatoIl', name: 'Creato Il', width: 150 },
    { key: 'modificatoDa', name: 'Modificato Da', width: 100 },
    { key: 'modificatoIl', name: 'Modificato Il', width: 150 }
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Gestione Consegne</h2>
        {canEdit('consegne') && (
          <button 
            onClick={() => openModal('consegna')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nuova Consegna
          </button>
        )}
      </div>

      <div style={{ height: '600px', width: '100%', overflowX: 'auto' }}>
        <DataGrid
          columns={columns}
          rows={consegne}
          onRowsUpdate={onGridRowsUpdated}
          enableCellSelect={true}
          rowHeight={35}
        />
      </div>
    </div>
  );
};

export default ConsegneInlineGrid;