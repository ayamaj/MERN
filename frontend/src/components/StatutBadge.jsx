import React from 'react';

const STATUTS = {
  en_attente: { label: 'En attente', className: 'status status-info' },
  validee: { label: 'Validée', className: 'status status-success' },
  annulee: { label: 'Annulée', className: 'status status-danger' }
};

export default function StatutBadge({ statut }) {
  const s = STATUTS[statut] || { label: statut, className: 'status' };
  return <span className={s.className}>{s.label}</span>;
}
