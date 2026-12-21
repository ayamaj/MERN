
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);

  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreurIA, setErreurIA] = useState('');

  const handleResumer = async () => {

    try {
        setLoadingAI(true);
        setErreurIA('');

        const res = await api.post('/ai/summarize', {
            titre: article.title,
            contenu: article.content
        });

        setSynthese(res.data);

    } catch (err) {
        setErreurIA(err.response?.data?.message || 'Erreur lors du résumé');
    } finally {
        setLoadingAI(false);
    }
};

  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    api.get(`/articles/${id}`)
      .then((res) => setArticle(res.data))
      .catch(() => {});
  }, [id]);

  const handleDelete = async () => {
    await api.delete(`/articles/${id}`);
    navigate('/articles');
  };
  

  if (!article) {
    return <p style={{ padding: '30px' }}>Chargement...</p>;
  }

  return (
    <article style={{
      background: 'white',
      padding: '28px',
      borderRadius: '12px',
      border: '1px solid #e2e8f0'
    }}>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>

        <span className="badge">
          {article.category || 'Cybersecurite'}
        </span>

        {user && (
          (article.author?._id === user._id || user.role === 'admin') && (
          <button
            onClick={handleDelete}
            style={{
              background: '#fee2e2',
              color: '#b91c1c',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Supprimer (JWT)
          </button>
          )
        )}
        {/* Résumé IA réservé aux utilisateurs connectés (route protégée) */}
        {user && (
        <button
    type="button"
    onClick={handleResumer}
    disabled={loadingAI}
>
    {loadingAI
        ? 'Analyse en cours...'
        : 'Resumer en 3 points cles'}
</button>
        )}

{erreurIA && <p className="alert-error">{erreurIA}</p>}

{synthese && (
    <div>
        <p>
            Temps de lecture estime :
            {synthese.tempsLecture} min
        </p>

        <ul>
            {synthese.points.map((pt, i) => (
                <li key={i}>{pt}</li>
            ))}
        </ul>
    </div>
)}

      </div>

      <h1 style={{
        fontSize: '1.8rem',
        margin: '12px 0 8px'
      }}>
        {article.title}
      </h1>

      <p style={{
        color: '#64748b',
        marginBottom: '20px'
      }}>
        Par <strong>{article.author?.name}</strong>
      </p>

      <p style={{ lineHeight: 1.7 }}>
        {article.content}
      </p>

      <div style={{ marginTop: '24px' }}>
        <Link to="/articles">
          &larr; Retour au catalogue
        </Link>
      </div>

    </article>
  );
}
