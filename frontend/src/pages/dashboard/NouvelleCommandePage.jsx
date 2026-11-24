// src/pages/dashboard/NouvelleCommandePage.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import Button from '../../components/ui/Button';
import ModalDocument from '../../components/ui/ModalDocument';
import ClientSection from '../../components/dashboard/nouvellecommande/ClientSection';
import LignesSection, { calcSousTotal } from '../../components/dashboard/nouvellecommande/LignesSection';
import ParametresSection from '../../components/dashboard/nouvellecommande/ParametresSection';
import RecapitulatifSection from '../../components/dashboard/nouvellecommande/RecapitulatifSection';
import { ModalVersement } from '../dashboard/commandedetail/ModalsCommande';
import api from '../../lib/axios';
import styles from './NouvelleCommandePage.module.css';
import { isReadOnlyError } from '../../lib/readOnly';

const nouvelleLigne = () => ({
  _key:          Math.random(),
  designation:   '',
  quantite:      '',
  prix_unitaire: '',
});

export default function NouvelleCommandePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/admin') ? '/admin' : '/dashboard';

  // ── State client ─────────────────────────────────────────────────────────
  const [clientSelectionne, setClient] = useState(null);

  // ── State commande ────────────────────────────────────────────────────────
  const [service,       setService]       = useState('IMPRIMERIE');
  const [remise,        setRemise]        = useState('');
  const [remiseType,    setRemiseType]    = useState('PERCENT'); // 'PERCENT' | 'MONTANT'
  const [tva,           setTva]           = useState(false);
  const [tvaTaux,       setTvaTaux]       = useState(18);
  const [dateEcheance,  setDateEcheance]  = useState('');
  const [notes,         setNotes]         = useState('');
  const [lignes,        setLignes]        = useState([nouvelleLigne()]);

  // ── State soumission ──────────────────────────────────────────────────────
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);

  // ── State post-création ───────────────────────────────────────────────────
  const [commandeCree, setCommandeCree] = useState(null);
  const [modalDoc,     setModalDoc]     = useState(null); // 'PRO_FORMA' | null

  const [modalVersement, setModalVersement]     = useState(false);
  const [versementLoading, setVersementLoading] = useState(false);

  const handleAjouterVersement = async (payload) => {
    setVersementLoading(true);
    try {
      await api.post(`/commandes/${commandeCree.id}/versements`, payload);
      const { data } = await api.get(`/commandes/${commandeCree.id}`);
      setCommandeCree(data);
      setModalVersement(false);
    } catch (e) {
      if (isReadOnlyError(e)) return; // mode consultation : déjà notifié
      alert(e.response?.data?.message ?? 'Erreur lors de l\'enregistrement du versement.');
    } finally {
      setVersementLoading(false);
    }
  };

  // ── Pré-remplissage client depuis navigation ──────────────────────────────
  useEffect(() => {
    if (location.state?.client) {
      setClient(location.state.client);
    }
  }, []);

  // ── Lignes ────────────────────────────────────────────────────────────────
  const updateLigne = (key, field, val) =>
    setLignes(ls => ls.map(l => l._key === key ? { ...l, [field]: val } : l));

  const ajouterLigne   = () => setLignes(ls => [...ls, nouvelleLigne()]);
  const supprimerLigne = (key) => {
    if (lignes.length === 1) return;
    setLignes(ls => ls.filter(l => l._key !== key));
  };

  // ── Remise ────────────────────────────────────────────────────────────────
  const handleRemiseTypeChange = (type) => {
    setRemiseType(type);
    setRemise(''); // évite qu'un % soit interprété comme un montant ou l'inverse
  };

  // ── Calculs ───────────────────────────────────────────────────────────────
  const sousTotal     = lignes.reduce((s, l) => s + calcSousTotal(l), 0);
  const remiseValeur  = parseFloat(remise) || 0;
  const montantRemise = remiseType === 'MONTANT'
    ? Math.min(remiseValeur, sousTotal)
    : sousTotal * (remiseValeur / 100);
  const apresRemise   = sousTotal - montantRemise;
  const montantTVA    = tva ? apresRemise * (tvaTaux / 100) : 0;
  const total         = apresRemise + montantTVA;

  // ── Validation ────────────────────────────────────────────────────────────
  const valider = () => {
    const e = {};
    if (!clientSelectionne) e.client = 'Sélectionnez un client.';
    lignes.forEach((l, i) => {
      if (!l.designation.trim())                e[`lig_${i}_des`] = 'Désignation requise.';
      if (!l.quantite || l.quantite <= 0)       e[`lig_${i}_qte`] = 'Quantité invalide.';
      if (l.prix_unitaire === '' || l.prix_unitaire < 0) e[`lig_${i}_pu`]  = 'Prix invalide.';
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Soumission ────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!valider()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/commandes', {
        client_id:      clientSelectionne.id,
        service,
        remise:         remiseValeur,
        remise_type:    remiseType,
        tva_applicable: tva,
        tva_taux:       tva ? tvaTaux : 0,
        date_echeance:  dateEcheance || null,
        notes:          notes || null,
        lignes: lignes.map((l, i) => ({
          designation:   l.designation,
          quantite:      parseFloat(l.quantite),
          prix_unitaire: parseFloat(l.prix_unitaire),
          ordre:         i + 1,
        })),
      });

      // console.log('réponse API complète:', data);
      // console.log('tva_applicable:', data.tva_applicable);
      // console.log('tva_taux:', data.tva_taux);

      setCommandeCree(data);
    } catch (e) {
      if (isReadOnlyError(e)) return; // mode consultation : déjà notifié
      const msg = e.response?.data?.message ?? 'Erreur lors de la création.';
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Rendu ─────────────────────────────────────────────────────────────────
  return (
    <AppLayout
      title="Nouvelle commande"
      subtitle="Espace agent"
      topbarActions={
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          ← Retour
        </Button>
      }
    >
      <div className={styles.layout}>

        {/* Colonne principale */}
        <div className={styles.colMain}>
          <ClientSection
            clientSelectionne={clientSelectionne}
            onSelect={setClient}
            onDeselect={() => setClient(null)}
            error={errors.client}
          />
          <LignesSection
            lignes={lignes}
            onChange={updateLigne}
            onAjouter={ajouterLigne}
            onSupprimer={supprimerLigne}
            errors={errors}
          />
        </div>

        {/* Colonne latérale */}
        <div className={styles.colSide}>
          <ParametresSection
            service={service}               onServiceChange={setService}
            remise={remise}                 onRemiseChange={setRemise}
            remiseType={remiseType}         onRemiseTypeChange={handleRemiseTypeChange}
            tva={tva}                       onTvaChange={setTva}
            tvaTaux={tvaTaux}               onTvaTauxChange={setTvaTaux}
            dateEcheance={dateEcheance}     onDateEcheanceChange={setDateEcheance}
            notes={notes}                   onNotesChange={setNotes}
          />
          <RecapitulatifSection
            sousTotal={sousTotal}
            remise={remise}
            remiseType={remiseType}
            montantRemise={montantRemise}
            tva={tva}
            tvaTaux={tvaTaux}
            montantTVA={montantTVA}
            total={total}
            loading={loading}
            commandeCree={commandeCree}
            montantRestant={commandeCree ? commandeCree.montant_total - commandeCree.montant_paye : 0}
            onSubmit={handleSubmit}
            onGenererProForma={() => setModalDoc('PRO_FORMA')}
            onVoirCommande={() => navigate(`${basePath}/commandes/${commandeCree.id}`)}
            onAjouterVersement={() => setModalVersement(true)}
          />
        </div>

      </div>

      {modalDoc && commandeCree && (
        <ModalDocument
          commande={{ ...commandeCree, versements: [] }}
          type={modalDoc}
          onClose={() => {
            setModalDoc(null);
            navigate(`${basePath}/commandes/${commandeCree.id}`);
          }}
        />
      )}

      {modalVersement && commandeCree && (
        <ModalVersement
          montantRestant={commandeCree.montant_total - commandeCree.montant_paye}
          onConfirm={handleAjouterVersement}
          onCancel={() => setModalVersement(false)}
          loading={versementLoading}
        />
      )}
    </AppLayout>
  );
}