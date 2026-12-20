import React from 'react';

export default function StockBadge({ quantite, seuilAlerte }) {
  if (quantite === 0) {
    return <span className="status status-danger">Rupture</span>;
  }

  if (quantite <= seuilAlerte) {
    return <span className="status status-warning">Stock faible</span>;
  }

  return <span className="status status-success">En stock</span>;
}
