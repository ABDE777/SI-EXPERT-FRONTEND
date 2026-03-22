import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/slices/authSlice';
import { Calendar, UploadCloud, FileText, Trash2, Edit, Plus, Search, Filter, X, ChevronDown, Building2, Upload } from 'lucide-react';
import { missionsAPI, documentsAPI, photosAPI, devisAPI, rapportsAPI, garagesAPI, expertiseAvantAPI, expertiseContradictoireAPI, arbitrageAPI, timelineAPI, usersAPI, facturesReparationAPI } from '../api';
import api from '../api';
import { showSuccess, showError, showConfirm } from '../components/Notification';
import CustomFileInput from '../components/CustomFileInput';
import ExpertiseAvantForm from '../components/ExpertiseAvantForm';
import ExpertiseContradictoireForm from '../components/ExpertiseContradictoireForm';
import TimelineVisualization from '../components/TimelineVisualization';
import {
  ArrowLeft, AlertTriangle, CheckCircle, XCircle,
  Car, ClipboardList, Camera, Image,
  PlusCircle, Briefcase, Save, Check
} from 'lucide-react';

    const STATUT_BADGE = {
      NOUVELLE: 'badge-blue', ACCEPTEE: 'badge-green', REFUSEE: 'badge-red',
      EN_COURS: 'badge-purple', CLOTUREE: 'badge-gray',
    };

export default function MissionDetailPage() {
      const { id } = useParams();
      const navigate = useNavigate();
      const { t, i18n } = useTranslation();
      const user = useSelector(selectUser);
      const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
      const tf = (key, ar, fr) => {
        const val = t(key);
        if (val && val !== key) return val;
        return langIsAr ? ar : fr;
      };
      const [mission, setMission] = useState(null);
      const [photos, setPhotos] = useState([]);
  const [lightbox, setLightbox] = useState({ open: false, index: 0 });
  const [photoUrls, setPhotoUrls] = useState({});
      const [devis, setDevis] = useState([]);
      const [rapports, setRapports] = useState([]);
      const [factures, setFactures] = useState([]);
      const [timelines, setTimelines] = useState([]);
      const [tab, setTab] = useState('info');
      const [loading, setLoading] = useState(true);

      const [refuseOpen, setRefuseOpen] = useState(false);
      const [motif, setMotif] = useState('');
      const [actionLoading, setActionLoading] = useState(false);
      const [actionError, setActionError] = useState('');

      // Factures approval states
      const [factureModalOpen, setFactureModalOpen] = useState(false);
      const [selectedFacture, setSelectedFacture] = useState(null);
      const [factureApprovalForm, setFactureApprovalForm] = useState({
        montantAccorde: '',
        observation: ''
      });
      const [factureApprovalLoading, setFactureApprovalLoading] = useState(false);

      // Factures upload states
      const [factureFile, setFactureFile] = useState(null);
      const [factureMontant, setFactureMontant] = useState('');
      const [factureGarageId, setFactureGarageId] = useState('');
      const [factureUploading, setFactureUploading] = useState(false);

      const [uploadFiles, setUploadFiles] = useState([]);
      const [etape, setEtape] = useState('AVANT_REPARATION');
      const [categorie, setCategorie] = useState('VUE_GENERALE_VEHICULE');
      const CATEGORY_LABEL = {
        DOCUMENT_DE_BASE: tf('mission_detail.photos_tab.categories.DOCUMENT_BASE', 'وثيقة أساسية', 'Document de base'),
        CONSTAT: tf('mission_detail.photos_tab.categories.CONSTAT', 'محضر', 'Constat'),
        VUE_GENERALE_VEHICULE: tf('mission_detail.photos_tab.categories.VUE_GENERALE_VEHICULE', 'عرض عام للمركبة', 'Vue Générale du Véhicule'),
        DOMMAGES_AVANT: tf('mission_detail.photos_tab.categories.DAMAGES_FRONT', 'أضرار الأمام', 'Dommages Avant'),
        DOMMAGES_ARRIERE: tf('mission_detail.photos_tab.categories.DAMAGES_REAR', 'أضرار الخلف', 'Dommages Arrière'),
        DOMMAGES_LATERAUX: tf('mission_detail.photos_tab.categories.DAMAGES_SIDE', 'أضرار جانبية', 'Dommages Latéraux'),
        DOMMAGES_INTERIEUR: tf('mission_detail.photos_tab.categories.DAMAGES_INTERIOR', 'أضرار داخلية', 'Dommages Intérieur'),
        SOUS_LE_CAPOT: tf('mission_detail.photos_tab.categories.SOUS_CAPOT', 'تحت الغطاء', 'Sous le Capot'),
        PLAQUE_IMMATRICULATION: tf('mission_detail.photos_tab.categories.PLAQUE_IMM', "لوحة التسجيل", "Plaque d'Immatriculation"),
        NUM_VIN: tf('mission_detail.photos_tab.categories.NUMERO_VIN', 'رقم VIN', 'Numéro VIN'),
        COMPTEUR_KILOMETRIQUE: tf('mission_detail.photos_tab.categories.COMPTEUR_KM', 'عداد الكيلومترات', 'Compteur Kilométrique'),
        AUTRE: tf('mission_detail.photos_tab.categories.AUTRE', 'أخرى', 'Autre'),
      };
      const [uploading, setUploading] = useState(false);

      const [rapportFile, setRapportFile] = useState(null);
      const [rapportType, setRapportType] = useState('FINAL');
      const [rapportLoading, setRapportLoading] = useState(false);

      const [expertiseAvant, setExpertiseAvant] = useState(null);

      const [expertiseContradictoire, setExpertiseContradictoire] = useState(null);
      const [arbitrage, setArbitrage] = useState(null);

      const [devisForm, setDevisForm] = useState({
        typeDevis: 'principal',
        montantPieces: '',
        montantPeinture: '',
        montantMainOeuvre: '',
        typeOperation: 'REPARATION',
        garageId: '',
        observation: '',
        demanderExpertiseContradictoire: false,
      });
      const [devisLoading, setDevisLoading] = useState(false);
      const [devisSubTab, setDevisSubTab] = useState('add'); // add | list
      const [devisPage, setDevisPage] = useState(1);
      const DEVIS_PAGE_SIZE = 5;
      const [devisFile, setDevisFile] = useState(null);
      const [garages, setGarages] = useState([]);
      const [documents, setDocuments] = useState([]);
      const [dataError, setDataError] = useState(null);
      const [accordModalOpen, setAccordModalOpen] = useState(false);
      const [accordModalDevis, setAccordModalDevis] = useState(null);
      const [accordModalObservation, setAccordModalObservation] = useState('');
      const [accordSaving, setAccordSaving] = useState(false);
      const [accordModalForm, setAccordModalForm] = useState({
        montantPieces: 0,
        montantPeinture: 0,
        montantMainOeuvre: 0,
        typeOperation: 'REPARATION',
      });
      const [garageSearchQuery, setGarageSearchQuery] = useState('');
      const [garageDropdownOpen, setGarageDropdownOpen] = useState(false);
      const garageInputRef = useRef(null);

      // Expert assignment states
      const [experts, setExperts] = useState([]);
      const [assignExpertModalOpen, setAssignExpertModalOpen] = useState(false);
      const [assignExpertLoading, setAssignExpertLoading] = useState(false);
      const [selectedExpertId, setSelectedExpertId] = useState('');

      // Close garage dropdown when clicking outside
      useEffect(() => {
        const handleClickOutside = (event) => {
          if (garageInputRef.current && !garageInputRef.current.contains(event.target)) {
            setGarageDropdownOpen(false);
          }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
      }, []);

      useEffect(() => {
        // reset pagination when devis list changes
        setDevisPage(1);
      }, [devis.length]);

      useEffect(() => {
        Promise.all([
          missionsAPI.getMission(id),
          photosAPI.getPhotos(id).catch(() => ({ data: [] })),
          devisAPI.getDevis(id).catch(() => ({ data: [] })),
          rapportsAPI.getRapports(id).catch(() => ({ data: [] })),
          facturesReparationAPI.getByMission(id).catch(() => ({ data: [] })),
          garagesAPI.getAll().catch(() => ({ data: [] })),
          documentsAPI.getDocuments(id).catch(() => ({ data: [] })),
          expertiseAvantAPI.getExpertise(id).catch(() => ({ data: null })),
          expertiseContradictoireAPI.getExpertise(id).catch(() => ({ data: null })),
          arbitrageAPI.getArbitrage(id).catch(() => ({ data: null })),
          timelineAPI.getTimelines(id).catch(() => ({ data: [] })),
          usersAPI.getExperts().catch(() => ({ data: [] })),
        ])
          .then(([m, p, d, r, f, g, docs, ea, ec, ar, tl, exp]) => {
            setMission(m.data);
            setPhotos(p.data || []);
            setDevis(d.data || []);
            setRapports(r.data || []);
            setFactures(f.data || []);
            setGarages(g.data || []);
            setDocuments(docs.data || []);
            setTimelines(Array.isArray(tl.data) ? tl.data : []);
            setExperts(Array.isArray(exp.data) ? exp.data : []);

            const eaData = Array.isArray(ea.data) ? ea.data[0] : ea.data;
            setExpertiseAvant(eaData);

            const ecData = Array.isArray(ec.data) ? ec.data[0] : ec.data;
            setExpertiseContradictoire(ecData);

            const arData = Array.isArray(ar.data) ? ar.data[0] : ar.data;
            setArbitrage(arData);
          })
          .catch((e) => {
            console.error('Load mission detail failed', e);
            setDataError(t('common.error') || 'Erreur de chargement');
          })
          .finally(() => setLoading(false));
      }, [id]);

  // Lazy fetch of photo blob on demand
  const fetchPhotoBlob = async (photoId) => {
    if (!photoId || photoUrls[photoId]) return;
    try {
      const res = await api.get(`/missions/${id}/photos/${photoId}/download`, { responseType: 'blob' });
      setPhotoUrls(prev => ({ ...prev, [photoId]: URL.createObjectURL(res.data) }));
    } catch (err) {
      console.warn('Cannot load photo preview', photoId, err);
    }
  };

  // Prefetch a small set (above the fold) when photos change
  useEffect(() => {
    if (!photos.length) return;
    const firstBatch = photos.slice(0, 12).map(p => p.id);
    firstBatch.forEach(fetchPhotoBlob);
  }, [photos]);

  // Lazy image component for thumbnails
  const LazyPhoto = ({ src, onVisible, alt }) => {
    const ref = useRef(null);
    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            onVisible && onVisible();
            obs.disconnect();
          }
        });
      }, { rootMargin: '100px' });
      obs.observe(el);
      return () => obs.disconnect();
    }, [onVisible]);

    return (
      <img
        ref={ref}
        src={src || undefined}
        alt={alt}
        loading="lazy"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          background: src ? 'transparent' : 'linear-gradient(90deg, #1b1f2b 25%, #222839 50%, #1b1f2b 75%)',
          backgroundSize: '200% 100%',
          animation: src ? 'none' : 'placeholderPulse 1.4s ease infinite'
        }}
      />
    );
  };

      const accepter = async (signaler = false) => {
        setActionLoading(true); setActionError('');
        try {
          await missionsAPI.accepter(id, signaler);
          // Refetch to get the proper DTO layout instead of raw entity
          const freshMission = await missionsAPI.getMission(id);
          setMission(freshMission.data);
          showSuccess(signaler ? 'Mission acceptée et signalée' : 'Mission acceptée avec succès');
        }
        catch (e) {
          setActionError(e.response?.data?.message || 'Erreur');
          showError(e.response?.data?.message || 'Erreur lors de l\'acceptation');
        }
        finally { setActionLoading(false); }
      };

      const refuser = async () => {
        if (!motif.trim()) { setActionError(t('mission_detail.modal_refus.motif_label')); return; }
        setActionLoading(true); setActionError('');
        try {
          await missionsAPI.refuser(id, motif);
          // Refetch to get the proper DTO layout
          const freshMission = await missionsAPI.getMission(id);
          setMission(freshMission.data); 
          setRefuseOpen(false); setMotif('');
          showSuccess('Mission refusée avec succès');
        } catch (e) {
          setActionError(e.response?.data?.message || 'Erreur');
          showError(e.response?.data?.message || 'Erreur lors du refus');
        }
        finally { setActionLoading(false); }
      };

      const openAssignExpertModal = () => {
        setSelectedExpertId(mission.expertId || '');
        setAssignExpertModalOpen(true);
      };

      const assignExpert = async () => {
        if (!selectedExpertId) {
          showError('Veuillez sélectionner un expert');
          return;
        }
        setAssignExpertLoading(true);
        try {
          await missionsAPI.affecter(id, selectedExpertId);
          // Refetch to get the proper DTO layout
          const freshMission = await missionsAPI.getMission(id);
          setMission(freshMission.data);
          showSuccess('Expert affecté avec succès');
          setAssignExpertModalOpen(false);
        } catch (e) {
          showError(e.response?.data?.message || 'Erreur lors de l\'affectation de l\'expert');
        } finally {
          setAssignExpertLoading(false);
        }
      };

      const uploadPhotos = async () => {
        if (!uploadFiles.length) return;
        setUploading(true);

        // Upload each file one by one
        const uploadedPhotos = [];
        for (const file of Array.from(uploadFiles)) {
          const fd = new FormData();
          fd.append('file', file);
          fd.append('etape', etape);
          fd.append('categorie', categorie);
          try {
            const r = await photosAPI.upload(id, fd);
            uploadedPhotos.push(r.data);
          } catch (e) {
            showError(`Échec upload ${file.name}: ${e.response?.data?.message || 'Erreur inconnue'}`);
          }
        }

        if (uploadedPhotos.length > 0) {
          setPhotos(prev => [...prev, ...uploadedPhotos]);
          setUploadFiles([]);
          showSuccess(`${uploadedPhotos.length} photo(s) uploadée(s) avec succès`);
        }
        setUploading(false);
      };

      const createDevis = async (e) => {
        e.preventDefault();
        setDevisLoading(true);
        try {
          const payload = {
            typeDevis: devisForm.typeDevis,
            garage: devisForm.garageId ? { id: devisForm.garageId } : null,
            typeOperation: devisForm.typeOperation,
            montantPieces: parseFloat(devisForm.montantPieces) || 0,
            montantPeinture: parseFloat(devisForm.montantPeinture) || 0,
            montantMainOeuvre: parseFloat(devisForm.montantMainOeuvre) || 0,
            observation: devisForm.observation || '',
          };
          // 1) Créer le devis (JSON simple)
          const r = await devisAPI.createDevis(id, payload);
          const created = r.data || r;

          // 2) Si un fichier est sélectionné, l'uploader comme document DEVIS_IMAGE
          if (devisFile) {
            const fd = new FormData();
            fd.append('file', devisFile);
            fd.append('nomDocument', created?.id ? `Devis-${created.id}` : devisFile.name);
            fd.append('categorie', 'DEVIS_IMAGE');
            try {
              const docRes = await documentsAPI.upload(id, fd);
              setDocuments(prev => [...prev, docRes.data || docRes]);
            } catch (err) {
              console.warn('Upload devis image failed', err);
            }
          }

          // 3) Recharger la liste depuis le backend pour refléter les montants calculés (montantTotal, etc.)
          try {
            const list = await devisAPI.getDevis(id);
            setDevis(list.data || list || []);
          } catch (err) {
            // fallback: au moins ajouter le devis créé localement
            setDevis(prev => [...prev, created]);
          }

          setDevisForm({
            typeDevis: 'principal',
            montantPieces: '',
            montantPeinture: '',
            montantMainOeuvre: '',
            typeOperation: 'REPARATION',
            garageId: '',
            observation: '',
            demanderExpertiseContradictoire: false,
          });
          setDevisFile(null);
          showSuccess('Devis créé avec succès');
        } catch (e) {
          showError(e.response?.data?.message || 'Erreur lors de la création du devis');
        } finally {
          setDevisLoading(false);
        }
      };

      const openAccordModal = (devisItem) => {
        setAccordModalDevis(devisItem);
        setAccordModalObservation('');
        // Initialize form with current devis values
        setAccordModalForm({
          montantPieces: parseFloat(devisItem.montantPieces) || 0,
          montantPeinture: parseFloat(devisItem.montantPeinture) || 0,
          montantMainOeuvre: parseFloat(devisItem.montantMainOeuvre) || 0,
          typeOperation: devisItem.typeOperation || 'REPARATION',
        });
        setAccordModalOpen(true);
      };

      const confirmAccordDevis = async () => {
        if (!accordModalDevis) return;
        setAccordSaving(true);
        try {
          const body = {
            observation: accordModalObservation || undefined,
            montantPieces: accordModalForm.montantPieces,
            montantPeinture: accordModalForm.montantPeinture,
            montantMainOeuvre: accordModalForm.montantMainOeuvre,
            typeOperation: accordModalForm.typeOperation,
          };
          const r = await devisAPI.accorder(id, accordModalDevis.id, body);
          // recharger la liste complète pour refléter montantTotal / statut
          try {
            const list = await devisAPI.getDevis(id);
            setDevis(list.data || list || []);
          } catch {
            setDevis(prev => prev.map(d => d.id === accordModalDevis.id ? (r.data || r) : d));
          }
          showSuccess('Devis accordé avec succès');
          setAccordModalOpen(false);
          setAccordModalDevis(null);
          setAccordModalObservation('');
        } catch (e) {
          showError(e.response?.data?.message || 'Erreur lors de l\'accord du devis');
        } finally {
          setAccordSaving(false);
        }
      };

      const uploadRapport = async () => {
        if (!rapportFile) return;
        setRapportLoading(true);
        const fd = new FormData();
        fd.append('file', rapportFile);
        fd.append('typeRapport', rapportType);
        try {
          const r = await rapportsAPI.create(id, fd);
          setRapports(prev => [...prev, r.data]);
          setRapportFile(null);
          setRapportType('FINAL');
          showSuccess('Rapport uploadé avec succès');
        } catch (e) {
          showError(e.response?.data?.message || 'Erreur upload rapport');
        }
        finally { setRapportLoading(false); }
      };

      const downloadRapport = async (rapportId, filename) => {
        try {
          const response = await rapportsAPI.download(id, rapportId);
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', filename || 'rapport.pdf');
          link.style.display = 'none';
          link.style.transition = 'none';
          document.body.appendChild(link);
          link.click();
          link.remove();
          showSuccess('Téléchargement terminé');
        } catch (e) {
          showError('Erreur téléchargement: ' + (e.response?.data?.message || e.message));
        }
      };

      const downloadDocument = async (documentId, filename) => {
        try {
          const response = await documentsAPI.download(id, documentId);
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', filename || 'document');
          link.style.display = 'none';
          link.style.transition = 'none';
          document.body.appendChild(link);
          link.click();
          link.remove();
          showSuccess(t('common.download') || 'Téléchargement démarré');
        } catch (e) {
          showError('Erreur téléchargement document: ' + (e.response?.data?.message || e.message));
        }
      };

  const viewPhoto = async (photoId, photoName) => {
    try {
      await fetchPhotoBlob(photoId);
      const response = await api.get(`/missions/${id}/photos/${photoId}/download`, { responseType: 'blob' });
      const imageUrl = window.URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = imageUrl;
      a.download = photoName || 'photo.jpg';
      a.style.display = 'none';
      a.style.transition = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(imageUrl);
      showSuccess(t('common.download') || 'Téléchargement démarré');
    } catch (e) {
      console.error('Error viewing photo:', e);
      showError('Erreur téléchargement photo: ' + (e.response?.data?.message || e.message));
    }
  };

      const deleteRapport = async (rapportId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce rapport?')) return;
        try {
          await rapportsAPI.delete(id, rapportId);
          setRapports(prev => prev.filter(r => r.id !== rapportId));
          showSuccess('Rapport supprimé avec succès');
        } catch (e) {
          showError(e.response?.data?.message || 'Erreur suppression');
        }
      };

      // Facture approval functions
      const openFactureApprovalModal = (facture) => {
        setSelectedFacture(facture);
        setFactureApprovalForm({
          montantAccorde: facture.montantAccorde || facture.montant || '',
          observation: facture.observationApproval || ''
        });
        setFactureModalOpen(true);
      };

      const approveFacture = async () => {
        if (!selectedFacture) return;
        setFactureApprovalLoading(true);
        try {
          const payload = {
            montantAccorde: parseFloat(factureApprovalForm.montantAccorde) || selectedFacture.montant,
            observation: factureApprovalForm.observation
          };
          const r = await facturesReparationAPI.approuver(id, selectedFacture.id, payload);
          setFactures(prev => prev.map(f => f.id === selectedFacture.id ? (r.data || r) : f));
          setFactureModalOpen(false);
          setSelectedFacture(null);
          showSuccess('Facture approuvée avec succès');
        } catch (e) {
          showError(e.response?.data?.message || 'Erreur lors de l\'approbation de la facture');
        } finally {
          setFactureApprovalLoading(false);
        }
      };

      const rejectFacture = async (motif) => {
        if (!selectedFacture) return;
        setFactureApprovalLoading(true);
        try {
          const r = await facturesReparationAPI.rejeter(id, selectedFacture.id, { motif });
          setFactures(prev => prev.map(f => f.id === selectedFacture.id ? (r.data || r) : f));
          setFactureModalOpen(false);
          setSelectedFacture(null);
          showSuccess('Facture rejetée avec succès');
        } catch (e) {
          showError(e.response?.data?.message || 'Erreur lors du rejet de la facture');
        } finally {
          setFactureApprovalLoading(false);
        }
      };

      const downloadFacture = async (factureId, filename) => {
        try {
          const response = await facturesReparationAPI.download(id, factureId);
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', filename || 'facture.pdf');
          link.style.display = 'none';
          link.style.transition = 'none';
          document.body.appendChild(link);
          link.click();
          link.remove();
          showSuccess('Téléchargement facture terminé');
        } catch (e) {
          showError('Erreur téléchargement facture: ' + (e.response?.data?.message || e.message));
        }
      };

      const uploadFacture = async () => {
        if (!factureFile) return;
        setFactureUploading(true);
        const fd = new FormData();
        fd.append('file', factureFile);
        if (factureMontant) fd.append('montant', factureMontant);
        if (factureGarageId) fd.append('garageId', factureGarageId);
        try {
          const r = await facturesReparationAPI.create(id, fd);
          setFactures(prev => [...prev, r.data || r]);
          setFactureFile(null);
          setFactureMontant('');
          setFactureGarageId('');
          showSuccess('Facture uploadée avec succès');
        } catch (e) {
          showError(e.response?.data?.message || 'Erreur upload facture');
        } finally {
          setFactureUploading(false);
        }
      };

      const pageDir = langIsAr ? 'rtl' : 'ltr';
      const pageAlign = langIsAr ? 'right' : 'left';

      if (loading) return <div style={{ padding: 80, textAlign: 'center', direction: pageDir }}><span className="loading-spin dark" /></div>;
      if (!mission) return <div className="page" style={{ direction: pageDir, textAlign: pageAlign }}><div className="empty-state">{t('common.not_found')}</div></div>;

      const badgeCls = STATUT_BADGE[mission.statut] || 'badge-gray';
      const isExpert = (user?.role || '').toLowerCase() === 'expert' || (user?.roles || []).includes('expert');
      const isAdmin = (user?.role || '').toLowerCase() === 'admin' || (user?.roles || []).includes('admin');
      
      // Allow matching by user's DB ID or Keycloak Subject ID against the DB's expertId or expert.id (if it's an entity object)
      const currentUserId = user?.dbId || user?.id; // Prefer DB ID set by KeycloakProvider
      const missionExpertId = mission.expertId || mission.expert?.id;
      const isAssignedExpert = isExpert && missionExpertId && String(currentUserId) === String(missionExpertId);
      
      const canAction = isAssignedExpert && mission.statut === 'NOUVELLE';
      const canEdit = isAssignedExpert;

      const infoRows = [
        { k: t('mission_detail.fields.assure'), v: mission.nomAssure },
        { k: t('mission_detail.fields.telephone'), v: mission.telephoneAssure },
        { k: t('mission_detail.fields.immatriculation'), v: mission.immatriculation },
        { k: t('mission_detail.fields.marque'), v: mission.marqueVehicule },
        { k: t('mission_detail.fields.modele'), v: mission.modeleVehicule },
        { k: t('mission_detail.fields.annee'), v: mission.anneeVehicule },
        { k: t('mission_detail.fields.parcours'), v: mission.parcours },
      ];

      const missionRows = [
        { k: t('mission_detail.fields.ref_sinistre'), v: mission.referenceSinistre },
        { k: t('mission_detail.fields.num_mission'), v: mission.numeroMission },
        { k: t('mission_detail.fields.type'), v: mission.typeMission },
        { k: t('mission_detail.fields.statut'), v: t(`statuts.${mission.statut}`) || mission.statut },
        { k: t('mission_detail.fields.date_creation'), v: mission.dateCreation ? new Date(mission.dateCreation).toLocaleString() : '—' },
        { k: t('mission_detail.fields.date_affectation'), v: mission.dateAffectation ? new Date(mission.dateAffectation).toLocaleString() : '—' },
        { k: tf('mission_detail.fields.date_acceptation', 'تاريخ القبول', "Date d'acceptation"), v: mission.dateAcceptation ? new Date(mission.dateAcceptation).toLocaleString() : '—' },
        { k: t('mission_detail.fields.expert'), v: mission.expertNom || '—' },
        { k: tf('mission_detail.fields.signalee', 'مبلّغ', 'Signalée'), v: mission.signalee ? (t('common.yes') || 'Oui') : '—' },
        { k: t('mission_detail.fields.motif_refus'), v: mission.motifRefus },
      ];

  const tabs = [
    { key: 'info', icon: <ClipboardList size={15} />, label: tf('mission_detail.tabs.info', 'معلومات', 'Informations') },
    { key: 'photos', icon: <Camera size={15} />, label: `${tf('mission_detail.tabs.photos', 'صور', 'Photos')} (${photos.length})` },
    { key: 'expertise', icon: <CheckCircle size={15} />, label: tf('mission_detail.tabs.expertise', 'ملف الخبير', 'Dossier expert') },
    { key: 'devis', icon: <Briefcase size={15} />, label: `${tf('mission_detail.tabs.devis', 'عروض الأسعار والتبادلات', 'Devis & échanges')} (${devis.length})` },
    { key: 'rapports', icon: <FileText size={15} />, label: `${tf('mission_detail.tabs.rapports', 'تقارير', 'Rapports')} (${rapports.length})` },
    { key: 'factures', icon: <FileText size={15} />, label: `${tf('mission_detail.tabs.factures', 'الفواتير', 'Factures')} (${factures.length})` },
    { key: 'timeline', icon: <ClipboardList size={15} />, label: tf('mission_detail.tabs.timeline', 'الجدول الزمني', 'Timeline') },
  ];

  const placeholderCss = `
    @keyframes placeholderPulse {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `;

      return (
        <div className="page" style={{ direction: pageDir, textAlign: pageAlign }}>
          <style>{placeholderCss}</style>
          {/* Header */}
          <div className="page-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                <button className="btn btn-sm btn-outline" onClick={() => navigate('/missions')}>
                  <ArrowLeft size={14} /> {t('mission_detail.back')}
                </button>
                <span className={`badge ${badgeCls}`}>{t(`statuts.${mission.statut}`) || mission.statut}</span>
                {mission.enCarence && (
                  <span className="badge badge-orange" style={{ gap: 4 }}>
                    <AlertTriangle size={11} /> {t('common.carence')}
                  </span>
                )}
              </div>
              <h1>{mission.referenceSinistre}</h1>
              <p>{mission.numeroMission} · {mission.typeMission?.replace(/_/g, ' ')}</p>
            </div>
           {canAction && (
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-success" onClick={() => accepter(false)} disabled={actionLoading}>
                  <CheckCircle size={15} /> {tf('mission_detail.accept', 'قبول المهمة', 'Accepter')}
                </button>
                <button className="btn btn-outline" onClick={() => accepter(true)} disabled={actionLoading}>
                  <CheckCircle size={15} /> {tf('mission_detail.accept_and_flag', 'قبول مع إبلاغ', 'Accepter et signaler')}
                </button>
                <button className="btn btn-danger" onClick={() => setRefuseOpen(true)} disabled={actionLoading}>
                  <XCircle size={15} /> {tf('mission_detail.refuse', 'رفض', 'Refuser')}
                </button>
              </div>
            )}
          </div>

          {actionError && <div className="error-msg"><AlertTriangle size={14} /> {actionError}</div>}
          {!canAction && isExpert && mission.statut === 'NOUVELLE' && (
            <div className="info-banner" style={{ marginBottom: 12 }}>
              {tf('mission_detail.accept_block.not_assigned', 'لا يمكنك traiter هذه المهمة car elle n’est pas affectée à vous.', 'Vous ne pouvez pas traiter cette mission car elle n’est pas affectée à vous.')}
            </div>
          )}

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: '1px solid var(--border)' }}>
            {tabs.map(tb => (
              <button
                key={tb.key}
                onClick={() => setTab(tb.key)}
                style={{
                  padding: '10px 20px', background: 'none', border: 'none',
                  borderBottom: tab === tb.key ? '2px solid var(--brand)' : '2px solid transparent',
                  color: tab === tb.key ? 'var(--brand)' : 'var(--text-muted)',
                  fontWeight: tab === tb.key ? 700 : 400, fontSize: 13, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 7, transition: 'all 0.15s',
                }}
              >
                {tb.icon} {tb.label}
              </button>
            ))}
          </div>

          {/* Tab: Info */}
          {tab === 'info' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              {/* Actions already in header for CAN action; avoid duplicate */}

              <div className="card">
                <div className="card-header">
                  <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ClipboardList size={16} /> {tf('mission_detail.cards.sinistre', 'معلومات الحادث', 'Informations sinistre')}
                  </span>
                </div>
                <div className="card-body">
                  {infoRows.filter(r => r.v).map(({ k, v }) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                      <span className="text-muted">{k}</span>
                      <span style={{ fontWeight: 500 }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Car size={16} /> {tf('mission_detail.cards.vehicle', 'المركبة', 'Véhicule')}
                  </span>
                </div>
                <div className="card-body">
                  {missionRows.filter(r => r.v).map(({ k, v }) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                      <span className="text-muted">{k}</span>
                      <span style={{ fontWeight: 500, maxWidth: 180, textAlign: 'right' }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

              {/* Tab: Expertise */}
              {tab === 'expertise' && (
                <div className="expertise-forms-container">
                  <ExpertiseAvantForm
                    missionId={id}
                    existingData={expertiseAvant}
                    onSave={(data) => {
                      setExpertiseAvant(data);
                      timelineAPI.getTimelines(id).then(r => setTimelines(r.data || []));
                    }}
                  />
                  <ExpertiseContradictoireForm
                    missionId={id}
                    existingData={expertiseContradictoire}
                    onSave={(data) => {
                      setExpertiseContradictoire(data);
                      timelineAPI.getTimelines(id).then(r => setTimelines(r.data || []));
                    }}
                  />
                </div>
              )}

          {/* Tab: Timeline */}
          {tab === 'timeline' && (
            <TimelineVisualization timelines={timelines} />
          )}

          {/* Tab: Factures */}
          {tab === 'factures' && (
            <div>
              <div className="card mb-4">
                <div className="card-header">
                  <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <UploadCloud size={16} /> {tf('mission_detail.factures_tab.upload', 'رفع فاتورة', 'Uploader une facture')}
                  </span>
                </div>
                <div className="card-body">
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ margin: 0, flex: '0 0 auto' }}>
                      <label className="form-label">{tf('mission_detail.factures_tab.file', 'ملف', 'Fichier')}</label>
                      <CustomFileInput
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(file) => setFactureFile(file)}
                        placeholder={tf('mission_detail.factures_tab.choose_file', 'اختر ملف', 'Choisir un fichier')}
                      />
                    </div>
                    <div className="form-group" style={{ margin: 0, flex: '1' }}>
                      <label className="form-label">{tf('mission_detail.factures_tab.montant', 'المبلغ', 'Montant')}</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        placeholder="0.00"
                        value={factureMontant}
                        onChange={(e) => setFactureMontant(e.target.value)}
                        style={{ width: '150px' }}
                      />
                    </div>
                    <div className="form-group" style={{ margin: 0, flex: '1' }}>
                      <label className="form-label">{tf('mission_detail.factures_tab.garage', 'الكراج', 'Garage')}</label>
                      <select
                        className="form-control"
                        value={factureGarageId}
                        onChange={(e) => setFactureGarageId(e.target.value)}
                        style={{ width: '200px' }}
                      >
                        <option value="">{tf('common.select', 'اختر', 'Sélectionner')}</option>
                        {garages.map(g => (
                          <option key={g.id} value={g.id}>{g.nom}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      className="btn btn-primary"
                      onClick={uploadFacture}
                      disabled={!factureFile || factureUploading}
                    >
                      {factureUploading ? <span className="loading-spin" style={{ width: 14, height: 14 }} /> : <UploadCloud size={14} />}
                      {tf('mission_detail.factures_tab.upload_btn', 'رفع', 'Uploader')}
                    </button>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FileText size={16} /> {tf('mission_detail.factures_tab.list', 'قائمة الفواتير', 'Liste des factures')}
                  </span>
                </div>
                <div className="card-body">
                  {factures.length === 0 ? (
                    <div className="empty-state">
                      <FileText size={40} strokeWidth={1} />
                      <p>{tf('mission_detail.factures_tab.empty', 'لا توجد فواتير', 'Aucune facture')}</p>
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table className="table">
                        <thead>
                          <tr>
                            <th>{tf('mission_detail.factures_tab.date', 'التاريخ', 'Date')}</th>
                            <th>{tf('mission_detail.factures_tab.garage', 'الكراج', 'Garage')}</th>
                            <th>{tf('mission_detail.factures_tab.montant', 'المبلغ', 'Montant')}</th>
                            <th>{tf('mission_detail.factures_tab.statut', 'الحالة', 'Statut')}</th>
                            <th>{tf('mission_detail.factures_tab.montant_accorde', 'المبلغ الموافق عليه', 'Montant accordé')}</th>
                            <th>{tf('common.actions', 'إجراءات', 'Actions')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {factures.map(facture => (
                            <tr key={facture.id}>
                              <td>{new Date(facture.dateReception).toLocaleDateString()}</td>
                              <td>{facture.garage?.nom || '—'}</td>
                              <td>{(facture.montant || 0).toFixed(2)} DH</td>
                              <td>
                                <span className={`badge badge-${
                                  facture.statutApproval === 'APPROUVEE' ? 'success' :
                                  facture.statutApproval === 'REJETEE' ? 'danger' :
                                  facture.statutApproval === 'PARTIELLEMENT_APPROUVEE' ? 'warning' : 'secondary'
                                }`}>
                                  {facture.statutApproval === 'APPROUVEE' ? 'Approuvée' :
                                   facture.statutApproval === 'REJETEE' ? 'Rejetée' :
                                   facture.statutApproval === 'PARTIELLEMENT_APPROUVEE' ? 'Partiellement approuvée' : 'En attente'}
                                </span>
                              </td>
                              <td>{(facture.montantAccorde || 0).toFixed(2)} DH</td>
                              <td>
                                <div style={{ display: 'flex', gap: 8 }}>
                                  <button
                                    className="btn btn-sm btn-outline"
                                    onClick={() => downloadFacture(facture.id, facture.urlFichier?.split('/').pop())}
                                  >
                                    <UploadCloud size={12} />
                                  </button>
                                  {canEdit && facture.statutApproval === 'EN_ATTENTE' && (
                                    <>
                                      <button
                                        className="btn btn-sm btn-success"
                                        onClick={() => openFactureApprovalModal(facture)}
                                      >
                                        <CheckCircle size={12} />
                                      </button>
                                      <button
                                        className="btn btn-sm btn-danger"
                                        onClick={() => {
                                          const motif = prompt('Motif du rejet:');
                                          if (motif) rejectFacture(motif);
                                        }}
                                      >
                                        <XCircle size={12} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab: Photos */}
          {tab === 'photos' && (
            <div>
              <div className="card mb-4">
                <div className="card-header">
                  <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <UploadCloud size={16} /> {t('mission_detail.photos_tab.import')}
                  </span>
                </div>
                <div className="card-body" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <div className="form-group" style={{ margin: 0, flex: '0 0 auto' }}>
                    <label className="form-label">{t('mission_detail.photos_tab.etape_label')}</label>
                    <select className="form-control" value={etape} onChange={e => setEtape(e.target.value)} disabled={!canEdit}>
                      <option value="AVANT_REPARATION">{t('mission_detail.photos_tab.etapes.AVANT_REPARATION')}</option>
                      <option value="EN_COURS_REPARATION">{t('mission_detail.photos_tab.etapes.EN_COURS_REPARATION')}</option>
                      <option value="APRES_REPARATION">{t('mission_detail.photos_tab.etapes.APRES_REPARATION')}</option>
                      <option value="AUTRE">{t('mission_detail.photos_tab.etapes.AUTRE')}</option>
                    </select>
                  </div>
                <div className="form-group" style={{ margin: 0, flex: '0 0 auto' }}>
                  <label className="form-label">{tf('mission_detail.photos_tab.categorie_label', 'الفئة', 'Catégorie')}</label>
                  <select className="form-control" value={categorie} onChange={e => setCategorie(e.target.value)} disabled={!canEdit}>
                    <option value="DOCUMENT_DE_BASE">{CATEGORY_LABEL.DOCUMENT_DE_BASE}</option>
                    <option value="CONSTAT">{CATEGORY_LABEL.CONSTAT}</option>
                    <option value="VUE_GENERALE_VEHICULE">{CATEGORY_LABEL.VUE_GENERALE_VEHICULE}</option>
                    <optgroup label={tf('mission_detail.photos_tab.categories.damages', 'الأضرار', 'Dommages')}>
                      <option value="DOMMAGES_AVANT">{CATEGORY_LABEL.DOMMAGES_AVANT}</option>
                      <option value="DOMMAGES_ARRIERE">{CATEGORY_LABEL.DOMMAGES_ARRIERE}</option>
                      <option value="DOMMAGES_LATERAUX">{CATEGORY_LABEL.DOMMAGES_LATERAUX}</option>
                      <option value="DOMMAGES_INTERIEUR">{CATEGORY_LABEL.DOMMAGES_INTERIEUR}</option>
                    </optgroup>
                    <optgroup label={tf('mission_detail.photos_tab.categories.tech', 'تجهيزات', 'Éléments techniques')}>
                      <option value="SOUS_LE_CAPOT">{CATEGORY_LABEL.SOUS_LE_CAPOT}</option>
                      <option value="PLAQUE_IMMATRICULATION">{CATEGORY_LABEL.PLAQUE_IMMATRICULATION}</option>
                      <option value="NUM_VIN">{CATEGORY_LABEL.NUM_VIN}</option>
                      <option value="COMPTEUR_KILOMETRIQUE">{CATEGORY_LABEL.COMPTEUR_KILOMETRIQUE}</option>
                    </optgroup>
                    <optgroup label={tf('common.other', 'أخرى', 'Autres')}>
                      <option value="AUTRE">{CATEGORY_LABEL.AUTRE}</option>
                    </optgroup>
                  </select>
                </div>
                  <div className="form-group" style={{ margin: 0, flex: 1 }}>
                    <label className="form-label">{t('mission_detail.photos_tab.files_label')}</label>
                    <CustomFileInput
                      multiple
                      accept="image/*"
                      onChange={e => setUploadFiles(e.target.files)}
                      disabled={!canEdit}
                      placeholder={tf('mission_detail.photos_tab.files_placeholder', 'اختر الصور', 'Choisir des fichiers')}
                      style={{ flex: 1 }}
                    />
                  </div>
                  <button className="btn btn-primary" onClick={uploadPhotos} disabled={!canEdit || uploading || !uploadFiles.length}>
                    {uploading
                      ? <span className="loading-spin" style={{ width: 16, height: 16, borderWidth: 2 }} />
                      : <><UploadCloud size={15} /> {t('mission_detail.photos_tab.upload_btn')}</>}
                  </button>
                </div>
              </div>

              {photos.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon"><Camera size={40} strokeWidth={1} /></div>
                  <p>{t('mission_detail.photos_tab.no_photos')}</p>
                </div>
              ) : (
                <div className="card">
                  <div className="card-header">
                    <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      📸 {tf('mission_detail.photos_tab.timeline_title', 'التسلسل الزمني للصور', 'Chronologie photos')}
                    </span>
                  </div>
                  <div className="card-body" style={{ display: 'grid', gap: 20 }}>
                    {/* AVANT REPARATION */}
                    {(() => {
                      const stageKey = 'AVANT_REPARATION';
                      const perStage = photos.filter(p => (p.stage || p.etape || 'AUTRE') === stageKey);
                      if (!perStage.length) return null;

                      const colDefs = [
                        {
                          key: 'vue_generale',
                          label: tf('mission_detail.photos_tab.cols.vue_generale', 'عرض عام', 'Vue générale'),
                          categories: ['VUE_GENERALE_VEHICULE'],
                        },
                        {
                          key: 'avant',
                          label: tf('mission_detail.photos_tab.cols.avant', 'أمام', 'Avant'),
                          categories: ['DOMMAGES_AVANT'],
                        },
                        {
                          key: 'arriere',
                          label: tf('mission_detail.photos_tab.cols.arriere', 'خلف', 'Arrière'),
                          categories: ['DOMMAGES_ARRIERE'],
                        },
                        {
                          key: 'lateral',
                          label: tf('mission_detail.photos_tab.cols.lateral', 'جانبي', 'Latéral'),
                          categories: ['DOMMAGES_LATERAUX', 'DOMMAGES_INTERIEUR'],
                        },
                      ];

                      const usedCategories = new Set(colDefs.flatMap(c => c.categories));
                      const otherItems = perStage.filter(p => !usedCategories.has(p.categorie));
                      const allCols = otherItems.length
                        ? [
                            ...colDefs,
                            {
                              key: 'autres',
                              label: tf('common.other', 'أخرى', 'Autres'),
                              categories: [],
                              customItems: otherItems,
                            },
                          ]
                        : colDefs;

                      let globalIndex = 0;

                      return (
                        <div style={{ borderRadius: 10, border: '1px solid var(--border)', padding: 14 }}>
                          <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 13 }}>
                            {t('mission_detail.photos_tab.etapes.AVANT_REPARATION')} ({perStage.length})
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, fontSize: 12 }}>
                            {allCols.map(col => {
                              const items = col.customItems || perStage.filter(p => col.categories.includes(p.categorie));
                              return (
                                <div key={col.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                  <div style={{ fontWeight: 600, textAlign: 'center', paddingBottom: 4, borderBottom: '1px solid var(--border)' }}>
                                    {col.label} {items.length ? `(${items.length})` : ''}
                                  </div>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', paddingTop: 4 }}>
                                    {items.map(p => {
                                      const imageUrl = photoUrls[p.id];
                                      globalIndex += 1;
                                      const localIndex = globalIndex;
                                      return (
                                        <div
                                          key={p.id}
                                          style={{ width: 80, height: 80, borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden', position: 'relative', cursor: 'pointer', background: 'var(--bg)' }}
                                          onClick={() => { fetchPhotoBlob(p.id); setLightbox({ open: true, index: photos.findIndex(ph => ph.id === p.id) }); }}
                                        >
                                          <LazyPhoto
                                            src={imageUrl}
                                            onVisible={() => fetchPhotoBlob(p.id)}
                                            alt={p.nomFichier}
                                          />
                                          <div
                                            style={{
                                              position: 'absolute',
                                              top: 4,
                                              left: 4,
                                              width: 20,
                                              height: 20,
                                              borderRadius: 999,
                                              background: 'rgba(0,0,0,0.65)',
                                              color: '#fff',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              fontSize: 11,
                                              fontWeight: 600,
                                            }}
                                          >
                                            {localIndex}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {/* EN COURS REPARATION */}
                    {(() => {
                      const stageKey = 'EN_COURS_REPARATION';
                      const perStage = photos.filter(p => (p.stage || p.etape || 'AUTRE') === stageKey);
                      if (!perStage.length) return null;

                      const colDefs = [
                        {
                          key: 'moteur',
                          label: tf('mission_detail.photos_tab.cols.moteur', 'المحرك', 'Moteur'),
                          categories: ['SOUS_LE_CAPOT'],
                        },
                        {
                          key: 'carrosserie',
                          label: tf('mission_detail.photos_tab.cols.carrosserie', 'الهيكل', 'Carrosserie'),
                          categories: ['DOMMAGES_AVANT', 'DOMMAGES_ARRIERE', 'DOMMAGES_LATERAUX', 'DOMMAGES_INTERIEUR'],
                        },
                      ];

                      const usedCategories = new Set(colDefs.flatMap(c => c.categories));
                      const otherItems = perStage.filter(p => !usedCategories.has(p.categorie));
                      const allCols = otherItems.length
                        ? [
                            ...colDefs,
                            {
                              key: 'autres',
                              label: tf('common.other', 'أخرى', 'Autres'),
                              categories: [],
                              customItems: otherItems,
                            },
                          ]
                        : colDefs;

                      let globalIndex = 0;

                      return (
                        <div style={{ borderRadius: 10, border: '1px solid var(--border)', padding: 14 }}>
                          <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 13 }}>
                            {t('mission_detail.photos_tab.etapes.EN_COURS_REPARATION')} ({perStage.length})
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, fontSize: 12 }}>
                            {allCols.map(col => {
                              const items = col.customItems || perStage.filter(p => col.categories.includes(p.categorie));
                              return (
                                <div key={col.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                  <div style={{ fontWeight: 600, textAlign: 'center', paddingBottom: 4, borderBottom: '1px solid var(--border)' }}>
                                    {col.label} {items.length ? `(${items.length})` : ''}
                                  </div>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', paddingTop: 4 }}>
                                    {items.map(p => {
                                      const imageUrl = photoUrls[p.id];
                                      globalIndex += 1;
                                      const localIndex = globalIndex;
                                      return (
                                        <div
                                          key={p.id}
                                          style={{ width: 80, height: 80, borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden', position: 'relative', cursor: 'pointer', background: 'var(--bg)' }}
                                          onClick={() => { fetchPhotoBlob(p.id); setLightbox({ open: true, index: photos.findIndex(ph => ph.id === p.id) }); }}
                                        >
                                          <LazyPhoto
                                            src={imageUrl}
                                            onVisible={() => fetchPhotoBlob(p.id)}
                                            alt={p.nomFichier}
                                          />
                                          <div
                                            style={{
                                              position: 'absolute',
                                              top: 4,
                                              left: 4,
                                              width: 20,
                                              height: 20,
                                              borderRadius: 999,
                                              background: 'rgba(0,0,0,0.65)',
                                              color: '#fff',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              fontSize: 11,
                                              fontWeight: 600,
                                            }}
                                          >
                                            {localIndex}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {/* APRES REPARATION */}
                    {(() => {
                      const stageKey = 'APRES_REPARATION';
                      const perStage = photos.filter(p => (p.stage || p.etape || 'AUTRE') === stageKey);
                      if (!perStage.length) return null;

                      const colDefs = [
                        {
                          key: 'vue_generale_apres',
                          label: tf('mission_detail.photos_tab.cols.vue_generale', 'عرض عام', 'Vue générale'),
                          categories: ['VUE_GENERALE_VEHICULE'],
                        },
                        {
                          key: 'details_apres',
                          label: tf('mission_detail.photos_tab.cols.details', 'تفاصيل', 'Détails'),
                          categories: ['DOMMAGES_AVANT', 'DOMMAGES_ARRIERE', 'DOMMAGES_LATERAUX', 'DOMMAGES_INTERIEUR', 'AUTRE'],
                        },
                      ];

                      const usedCategories = new Set(colDefs.flatMap(c => c.categories));
                      const otherItems = perStage.filter(p => !usedCategories.has(p.categorie));
                      const allCols = otherItems.length
                        ? [
                            ...colDefs,
                            {
                              key: 'autres',
                              label: tf('common.other', 'أخرى', 'Autres'),
                              categories: [],
                              customItems: otherItems,
                            },
                          ]
                        : colDefs;

                      let globalIndex = 0;

                      return (
                        <div style={{ borderRadius: 10, border: '1px solid var(--border)', padding: 14 }}>
                          <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 13 }}>
                            {t('mission_detail.photos_tab.etapes.APRES_REPARATION')} ({perStage.length})
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, fontSize: 12 }}>
                            {allCols.map(col => {
                              const items = col.customItems || perStage.filter(p => col.categories.includes(p.categorie));
                              return (
                                <div key={col.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                  <div style={{ fontWeight: 600, textAlign: 'center', paddingBottom: 4, borderBottom: '1px solid var(--border)' }}>
                                    {col.label} {items.length ? `(${items.length})` : ''}
                                  </div>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', paddingTop: 4 }}>
                                    {items.map(p => {
                                      const imageUrl = photoUrls[p.id];
                                      globalIndex += 1;
                                      const localIndex = globalIndex;
                                      return (
                                        <div
                                          key={p.id}
                                          style={{ width: 80, height: 80, borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden', position: 'relative', cursor: 'pointer', background: 'var(--bg)' }}
                                          onClick={() => { fetchPhotoBlob(p.id); setLightbox({ open: true, index: photos.findIndex(ph => ph.id === p.id) }); }}
                                        >
                                          <LazyPhoto
                                            src={imageUrl}
                                            onVisible={() => fetchPhotoBlob(p.id)}
                                            alt={p.nomFichier}
                                          />
                                          <div
                                            style={{
                                              position: 'absolute',
                                              top: 4,
                                              left: 4,
                                              width: 20,
                                              height: 20,
                                              borderRadius: 999,
                                              background: 'rgba(0,0,0,0.65)',
                                              color: '#fff',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              fontSize: 11,
                                              fontWeight: 600,
                                            }}
                                          >
                                            {localIndex}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {/* AUTRE */}
                    {(() => {
                      const stageKey = 'AUTRE';
                      const perStage = photos.filter(p => (p.stage || p.etape || 'AUTRE') === stageKey);
                      if (!perStage.length) return null;

                      let globalIndex = 0;

                      return (
                        <div style={{ borderRadius: 10, border: '1px solid var(--border)', padding: 14 }}>
                          <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 13 }}>
                            {t('mission_detail.photos_tab.etapes.AUTRE') || 'Autre'} ({perStage.length})
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {perStage.map(p => {
                              const imageUrl = photoUrls[p.id];
                              globalIndex += 1;
                              const localIndex = globalIndex;
                              return (
                                <div
                                  key={p.id}
                                  style={{ width: 80, height: 80, borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden', position: 'relative', cursor: 'pointer', background: 'var(--bg)' }}
                                  onClick={() => { fetchPhotoBlob(p.id); setLightbox({ open: true, index: photos.findIndex(ph => ph.id === p.id) }); }}
                                >
                                  <LazyPhoto
                                    src={imageUrl}
                                    onVisible={() => fetchPhotoBlob(p.id)}
                                    alt={p.nomFichier}
                                  />
                                  <div
                                    style={{
                                      position: 'absolute',
                                      top: 4,
                                      left: 4,
                                      width: 20,
                                      height: 20,
                                      borderRadius: 999,
                                      background: 'rgba(0,0,0,0.65)',
                                      color: '#fff',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontSize: 11,
                                      fontWeight: 600,
                                    }}
                                  >
                                    {localIndex}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Modal viewer (non fullscreen) */}
          {lightbox.open && photos[lightbox.index] && (() => {
            const current = photos[lightbox.index];
            const stageLabel = t(`mission_detail.photos_tab.etapes.${current.stage || current.etape}`) || (current.stage || current.etape || '').replace(/_/g, ' ');
            const catLabel = CATEGORY_LABEL[current.categorie] || (current.categorie || '').replace(/_/g, ' ');
            const uploadedAt = current.dateUpload ? new Date(current.dateUpload) : null;
            const uploadedDateStr = uploadedAt ? uploadedAt.toLocaleDateString() : '—';
            const uploadedTimeStr = uploadedAt ? uploadedAt.toLocaleTimeString() : '';
            return (
              <div
                onClick={() => setLightbox({ open: false, index: 0 })}
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: 'rgba(0,0,0,0.65)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 9999,
                  padding: '24px',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: '82vw',
                    maxWidth: 1100,
                    maxHeight: '88vh',
                    background: 'linear-gradient(145deg, #0f111d, #0b0d17)',
                    borderRadius: 14,
                    boxShadow: '0 18px 55px rgba(0,0,0,0.45)',
                    padding: '16px 16px 20px',
                    display: 'grid',
                    gridTemplateRows: 'auto 1fr auto',
                    gap: 12,
                    color: 'var(--text)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <Image size={18} /> <span style={{ fontWeight: 600 }}>{current.nomFichier}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button className="btn btn-sm btn-outline" onClick={() => setLightbox({ open: false, index: 0 })}>✕</button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 16, alignItems: 'stretch' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 11, alignSelf: 'stretch' }}>
                      <span className="badge badge-blue" style={{ fontSize: 11 }}>
                        {stageLabel}
                      </span>
                      <span className="badge badge-gray" style={{ fontSize: 11 }}>
                        {catLabel}
                      </span>
                      <span className="badge badge-gray" style={{ fontSize: 11 }}>
                        {tf('mission_detail.photos_tab.meta.date', 'التاريخ', 'Date')} : {uploadedDateStr}
                      </span>
                      {uploadedTimeStr && (
                        <span className="badge badge-gray" style={{ fontSize: 11 }}>
                          {tf('mission_detail.photos_tab.meta.heure', 'الوقت', 'Heure')} : {uploadedTimeStr}
                        </span>
                      )}
                      <button
                        className="btn btn-sm"
                        style={{ marginTop: 8, width: '100%', justifyContent: 'center', background: '#ffb703', color: '#0b0d17', fontWeight: 700, border: 'none' }}
                        onClick={() => viewPhoto(current.id, current.nomFichier)}
                      >
                        <Download size={14} style={{ marginRight: 6 }} />
                        {tf('common.download', 'تحميل', 'Télécharger')}
                      </button>
                    </div>
                    <div style={{ position: 'relative', background: '#0b0d17', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      <img
                        src={photoUrls[current.id] || undefined}
                        alt={current.nomFichier}
                        style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain', display: 'block' }}
                      />
                      <button
                        className="btn btn-sm"
                        style={{
                          position: 'absolute',
                          left: 12,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'var(--brand)',
                          color: '#ffffff',
                          border: 'none',
                          width: 32,
                          height: 32,
                          borderRadius: 999,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 18,
                        }}
                        disabled={lightbox.index === 0}
                        onClick={(e) => { e.stopPropagation(); setLightbox((lb) => ({ open: true, index: Math.max(0, lb.index - 1) })); }}>
                        ‹
                      </button>
                      <button
                        className="btn btn-sm"
                        style={{
                          position: 'absolute',
                          right: 12,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'var(--brand)',
                          color: '#ffffff',
                          border: 'none',
                          width: 32,
                          height: 32,
                          borderRadius: 999,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 18,
                        }}
                        disabled={lightbox.index === photos.length - 1}
                        onClick={(e) => { e.stopPropagation(); setLightbox((lb) => ({ open: true, index: Math.min(photos.length - 1, lb.index + 1) })); }}>
                        ›
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', fontSize: 12 }}>
                    <div className="text-muted">
                      {lightbox.index + 1} / {photos.length}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Tab: Devis */}
          {tab === 'devis' && (
              <div>
              {/* Sous-onglets internes: Ajouter / Liste (sans ajout pour admin) */}
              <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                {([
                  !isAdmin && ['add', tf('mission_detail.devis_tab.sub_add', 'إضافة عرض', 'Ajouter devis')],
                  ['list', tf('mission_detail.devis_tab.sub_list', 'قائمة العروض', 'Liste devis')],
                ].filter(Boolean)).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setDevisSubTab(key)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      border: '1px solid ' + (devisSubTab === key ? 'var(--brand)' : 'var(--border)'),
                      background: devisSubTab === key ? 'var(--brand-light)' : 'transparent',
                      color: devisSubTab === key ? 'var(--brand)' : 'var(--text-muted)',
                      fontSize: 12,
                      fontWeight: devisSubTab === key ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Sous-page: Ajouter devis (non visible pour admin) */}
              {devisSubTab === 'add' && !isAdmin && (
                <div className="card">
                <div className="card-header">
                  <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <PlusCircle size={16} /> {t('mission_detail.devis_tab.new')}
                  </span>
                </div>
                <div className="card-body">
                  <form onSubmit={createDevis}>
                    <div className="form-group">
                      <label className="form-label">{tf('mission_detail.devis_tab.type_devis', 'نوع العرض', 'Type de devis')}</label>
                      <select
                        className="form-control"
                        value={devisForm.typeDevis}
                        onChange={e => setDevisForm(p => ({ ...p, typeDevis: e.target.value }))}
                        disabled={!canEdit}
                      >
                        <option value="principal">{tf('mission_detail.devis_tab.type_devis_principal', 'عرض رئيسي', 'Principal')}</option>
                        <option value="additionnel">{tf('mission_detail.devis_tab.type_devis_additionnel', 'عرض إضافي', 'Additionnel')}</option>
                      </select>
                    </div>

                    {/* Upload image du devis */}
                    <div className="form-group">
                      <label className="form-label">{tf('mission_detail.devis_tab.upload_image', 'تحميل صورة العرض', 'Uploader le devis (image)')}</label>
                      <CustomFileInput
                        accept="image/*"
                        onChange={e => setDevisFile(e.target.files[0] || null)}
                        disabled={!canEdit}
                        placeholder={tf('mission_detail.devis_tab.upload_image_placeholder', 'اختر صورة العرض', 'Choisir une image de devis')}
                      />
                      <small className="text-muted">
                        {tf('mission_detail.devis_tab.upload_image_hint', 'سيتم حفظ الصورة كوثيقة من نوع DEVIS_IMAGE', 'Lʼimage sera enregistrée comme document de type DEVIS_IMAGE')}
                      </small>
                    </div>

                    {/* Garage avec recherche prédictive (autocomplete) */}
                    <div className="form-group" ref={garageInputRef}>
                      <label className="form-label">{t('mission_detail.devis_tab.garage')}</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type="text"
                          className="form-control"
                          value={devisForm.garageId ? (garages.find(g => g.id === devisForm.garageId)?.nom || '') : garageSearchQuery}
                          onChange={e => {
                            setGarageSearchQuery(e.target.value);
                            setDevisForm(p => ({ ...p, garageId: '' }));
                            setGarageDropdownOpen(true);
                          }}
                          onFocus={() => setGarageDropdownOpen(true)}
                          placeholder={t('mission_detail.devis_tab.select_garage')}
                          disabled={!canEdit}
                          autoComplete="off"
                        />
                        {garageDropdownOpen && canEdit && (
                          <div style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            right: 0,
                            zIndex: 1000,
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            background: 'var(--card-bg)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                            maxHeight: 200,
                            overflowY: 'auto',
                            marginTop: 4,
                          }}>
                            {/* Option: Garage personnalisé (si recherche ne correspond à rien) */}
                            {garageSearchQuery.trim() && !garages.some(g => 
                              g.nom.toLowerCase().includes(garageSearchQuery.toLowerCase())
                            ) && (
                              <div
                                style={{
                                  padding: '10px 12px',
                                  cursor: 'pointer',
                                  borderBottom: '1px solid var(--border)',
                                  fontSize: 13,
                                }}
                                onClick={() => {
                                  // Garage personnalisé - on garde le nom mais pas d'ID
                                  setDevisForm(p => ({ ...p, garageId: '', garageName: garageSearchQuery }));
                                  setGarageDropdownOpen(false);
                                }}
                              >
                                <strong>+ {t('mission_detail.devis_tab.add_custom_garage') || 'Ajouter le garage personnalisé:'} {garageSearchQuery}</strong>
                              </div>
                            )}
                            {/* Liste des garages filtrés */}
                            {garages
                              .filter(g => g.nom.toLowerCase().includes(garageSearchQuery.toLowerCase()))
                              .slice(0, 10)
                              .map(g => (
                                <div
                                  key={g.id}
                                  style={{
                                    padding: '10px 12px',
                                    cursor: 'pointer',
                                    borderBottom: '1px solid var(--border)',
                                    fontSize: 13,
                                    background: devisForm.garageId === g.id ? 'var(--brand-light)' : 'transparent',
                                  }}
                                  onClick={() => {
                                    setDevisForm(p => ({ ...p, garageId: g.id }));
                                    setGarageSearchQuery(g.nom);
                                    setGarageDropdownOpen(false);
                                  }}
                                >
                                  {g.nom}
                                  {g.ville && <span className="text-muted" style={{ marginLeft: 8 }}>— {g.ville}</span>}
                                </div>
                              ))
                            }
                            {garages.filter(g => g.nom.toLowerCase().includes(garageSearchQuery.toLowerCase())).length === 0 && !garageSearchQuery && (
                              <div style={{ padding: '10px 12px', fontSize: 13, color: 'var(--text-muted)' }}>
                                {t('mission_detail.devis_tab.no_garages') || 'Aucun garage disponible'}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <small className="text-muted">
                        {t('mission_detail.devis_tab.garage_hint') || 'Recherchez un garage ou saisissez un nom personnalisé'}
                      </small>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t('mission_detail.devis_tab.type_op')}</label>
                      <select
                        className="form-control"
                        value={devisForm.typeOperation}
                        onChange={e => setDevisForm(p => ({ ...p, typeOperation: e.target.value }))}
                        disabled={!canEdit}
                      >
                        <option value="REPARATION">{t('mission_detail.devis_tab.type_reparation')}</option>
                        <option value="PIECES_ORIGINE">{t('mission_detail.devis_tab.type_pieces_origine')}</option>
                        <option value="PIECES_ADAPTABLES">{t('mission_detail.devis_tab.type_pieces_adaptables')}</option>
                        <option value="PIECES_OCCASION">{t('mission_detail.devis_tab.type_pieces_occasion')}</option>
                      </select>
                    </div>

                    {[
                      ['montantPieces', t('mission_detail.devis_tab.pieces')],
                      ['montantPeinture', t('mission_detail.devis_tab.peinture')],
                      ['montantMainOeuvre', t('mission_detail.devis_tab.mo')],
                    ].map(([k, label]) => (
                      <div className="form-group" key={k}>
                        <label className="form-label">{label}</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          className="form-control"
                          value={devisForm[k]}
                          onChange={e => setDevisForm(p => ({ ...p, [k]: e.target.value }))}
                          disabled={!canEdit}
                        />
                      </div>
                    ))}

                    {/* Montant total calculé (lecture seule) */}
                    <div className="form-group">
                      <label className="form-label">{tf('mission_detail.devis_tab.montant_total', 'المبلغ الإجمالي للعرض', 'Montant total du devis')}</label>
                      <input
                        type="text"
                        className="form-control"
                        disabled
                        value={['montantPieces', 'montantPeinture', 'montantMainOeuvre']
                          .map(k => parseFloat(devisForm[k]) || 0)
                          .reduce((a, b) => a + b, 0)
                          .toFixed(2) + ' DH'}
                      />
                    </div>

                    {/* Demander expertise contradictoire */}
                    <div className="form-group">
                      <label className="form-label">{tf('mission_detail.devis_tab.demander_contradictoire', 'طلب خبرة تناقضية', 'Demander expertise contradictoire')}</label>
                      <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <input
                            type="radio"
                            name="demanderContradictoire"
                            checked={!!devisForm.demanderExpertiseContradictoire}
                            onChange={() => setDevisForm(p => ({ ...p, demanderExpertiseContradictoire: true }))}
                            disabled={!canEdit}
                          />
                          {t('common.yes') || 'Oui'}
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <input
                            type="radio"
                            name="demanderContradictoire"
                            checked={!devisForm.demanderExpertiseContradictoire}
                            onChange={() => setDevisForm(p => ({ ...p, demanderExpertiseContradictoire: false }))}
                            disabled={!canEdit}
                          />
                          {t('common.no') || 'Non'}
                        </label>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t('mission_detail.devis_tab.observations')}</label>
                      <textarea
                        className="form-control"
                        rows={2}
                        value={devisForm.observation}
                        onChange={e => setDevisForm(p => ({ ...p, observation: e.target.value }))}
                        disabled={!canEdit}
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={!canEdit || devisLoading}
                      style={{ width: '100%', justifyContent: 'center' }}
                    >
                      {devisLoading ? (
                        <span className="loading-spin" style={{ width: 16, height: 16 }} />
                      ) : (
                        <>
                          <Save size={14} /> {t('mission_detail.devis_tab.create_btn')}
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
              )}

              {/* Sous-page: Liste devis + pagination */}
              {devisSubTab === 'list' && (
                <div className="card" style={{ marginTop: 12 }}>
                  <div className="card-header">
                    <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Briefcase size={16} /> {t('mission_detail.devis_tab.existing')}
                    </span>
                  </div>
                  {devis.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">
                        <Briefcase size={40} strokeWidth={1} />
                      </div>
                      <p>{t('mission_detail.devis_tab.no_devis')}</p>
                    </div>
                  ) : (
                    <div style={{ padding: '0 16px 10px' }}>
                      {(() => {
                        const totalPages = Math.max(1, Math.ceil(devis.length / DEVIS_PAGE_SIZE));
                        const currentPage = Math.min(Math.max(devisPage, 1), totalPages);
                        const start = (currentPage - 1) * DEVIS_PAGE_SIZE;
                        const slice = devis.slice(start, start + DEVIS_PAGE_SIZE);
                        return (
                          <>
                            {slice.map(d => (
                        <div key={d.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <span style={{ fontWeight: 700, fontSize: 14 }}>
                                {(d.montantTotal != null ? parseFloat(d.montantTotal).toFixed(2) : '0.00')} DH
                              </span>
                              <span className="text-muted" style={{ fontSize: 11 }}>
                                {d.montantPieces} / {d.montantPeinture} / {d.montantMainOeuvre}
                              </span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                              {d.estAccorde || d.accorde ? (
                                <span className="badge badge-green" style={{ gap: 4 }}>
                                  <Check size={11} /> {t('mission_detail.devis_tab.accorded')}
                                </span>
                              ) : (
                                <>
                                  <span className="badge badge-gray" style={{ fontSize: 11 }}>
                                    {tf('mission_detail.devis_tab.a_valider', 'في انتظار الموافقة', 'À valider')}
                                  </span>
                                  {canEdit && (
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-success"
                                      style={{ marginTop: 4, fontSize: 11, padding: '4px 10px' }}
                                      onClick={() => openAccordModal(d)}
                                    >
                                      <Check size={11} /> {t('mission_detail.devis_tab.accord_btn')}
                                    </button>
                                  )}
                                </>
                              )}
                              {d.typeDevis && (
                                <span className="badge badge-blue" style={{ fontSize: 10 }}>
                                  {(d.typeDevis || '').toUpperCase()}
                                </span>
                              )}
                            </div>
                          </div>
                          {((d.garage && d.garage.nom) || d.garageNom) && (
                            <div style={{ fontSize: 12, marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
                              <Building2 size={12} /> {(d.garage && d.garage.nom) || d.garageNom}
                            </div>
                          )}
                          {d.typeOperation && (
                            <div style={{ fontSize: 11, marginTop: 2 }} className="text-muted">
                              {tf('mission_detail.devis_tab.type_op', 'نوع العملية', "Type d'opération")}: {d.typeOperation}
                            </div>
                          )}
                          {d.observation && (
                            <div style={{ fontSize: 11, marginTop: 4, fontStyle: 'italic' }}>
                              {d.observation}
                            </div>
                          )}
                          {(() => {
                            // Associer les documents DEVIS_IMAGE à ce devis via le nom ("Devis-<id>" ou id dans le nom)
                            const relatedDocs = (documents || []).filter(doc =>
                              (doc.categorie === 'DEVIS_IMAGE' || doc.categorie === 'Devis_image' || doc.categorie === 'DEVIS_IMAGE'.toLowerCase()) &&
                              (doc.nomDocument?.startsWith(`Devis-${d.id}`) || doc.nomDocument?.includes(String(d.id)))
                            );
                            if (!relatedDocs.length) return null;
                            return (
                              <div style={{ fontSize: 11, marginTop: 6 }}>
                                <div style={{ fontWeight: 600, marginBottom: 2 }}>
                                  {tf('mission_detail.devis_tab.docs_title', 'وثائق العرض', 'Documents du devis')} ({relatedDocs.length})
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                  {relatedDocs.map(doc => (
                                    <button
                                      key={doc.id}
                                      type="button"
                                      className="btn btn-sm btn-outline"
                                      style={{ fontSize: 11, padding: '3px 8px' }}
                                      onClick={() => downloadDocument(doc.id, doc.nomDocument)}
                                    >
                                      <FileText size={12} /> {doc.nomDocument}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ))}
                            {/* Pagination controls */}
                            {totalPages > 1 && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: 12 }}>
                                <span className="text-muted">
                                  {currentPage} / {totalPages}
                                </span>
                                <div style={{ display: 'flex', gap: 6 }}>
                                  <button
                                    className="btn btn-sm btn-outline"
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() => setDevisPage(p => Math.max(1, p - 1))}
                                  >
                                    ‹
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline"
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() => setDevisPage(p => Math.min(totalPages, p + 1))}
                                  >
                                    ›
                                  </button>
                                </div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab: Rapports */}
          {tab === 'rapports' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {/* Upload Card */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <UploadCloud size={16} /> {t('mission_detail.rapports_tab.upload') || 'Importer un rapport'}
                  </span>
                </div>
                <div className="card-body">
                  <div className="form-group">
                    <label className="form-label">{t('mission_detail.rapports_tab.type') || 'Type de rapport'}</label>
                    <select className="form-control" value={rapportType} onChange={e => setRapportType(e.target.value)} disabled={!canEdit}>
                      <option value="EXPERTISE_INITIALE">{t('mission_detail.rapports_tab.types.EXPERTISE_INITIALE') || 'Expertise Initiale'}</option>
                      <option value="EXPERTISE_CONTRADICTOIRE">{t('mission_detail.rapports_tab.types.EXPERTISE_CONTRADICTOIRE') || 'Expertise Contradictoire'}</option>
                      <option value="ARBITRAGE">{t('mission_detail.rapports_tab.types.ARBITRAGE') || 'Arbitrage'}</option>
                      <option value="FINAL">{t('mission_detail.rapports_tab.types.FINAL') || 'Rapport Final'}</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('mission_detail.rapports_tab.file') || 'Fichier (PDF, DOC)'}</label>
                    <CustomFileInput
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={e => setRapportFile(e.target.files[0])}
                      disabled={!canEdit}
                      placeholder={tf('mission_detail.rapports_tab.file_placeholder', 'اختر ملف التقرير', 'Choisir un fichier de rapport')}
                    />
                  </div>
                  <button className="btn btn-primary" onClick={uploadRapport} disabled={!canEdit || rapportLoading || !rapportFile} style={{ width: '100%', justifyContent: 'center' }}>
                    {rapportLoading
                      ? <span className="loading-spin" style={{ width: 16, height: 16 }} />
                      : <><UploadCloud size={14} /> {t('mission_detail.rapports_tab.upload_btn') || 'Uploader le rapport'}</>}
                  </button>
                </div>
              </div>

              {/* List Card */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FileText size={16} /> {t('mission_detail.rapports_tab.list') || 'Rapports existants'}
                  </span>
                </div>
                {rapports.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon"><FileText size={40} strokeWidth={1} /></div>
                    <p>{t('mission_detail.rapports_tab.no_rapports') || 'Aucun rapport'}</p>
                  </div>
                ) : (
                  <div style={{ padding: '0 16px' }}>
                    {rapports.map(r => (
                      <div key={r.id} style={{ padding: '16px 0', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{r.nomFichier}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', gap: 8, alignItems: 'center' }}>
                            <span className="badge badge-purple">{r.typeRapport?.replace(/_/g, ' ')}</span>
                            <span>{new Date(r.dateGeneration).toLocaleDateString()}</span>
                            {r.tailleFichier && <span>• {(r.tailleFichier / 1024).toFixed(1)} KB</span>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-sm btn-outline" onClick={() => downloadRapport(r.id, r.nomFichier)} title={t('common.download') || 'Télécharger'}>
                            <Download size={14} />
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => deleteRapport(r.id)} title={t('common.delete') || 'Supprimer'}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Refuse Modal */}
          {refuseOpen && (
            <div className="modal-overlay" onClick={() => setRefuseOpen(false)}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <XCircle size={18} color="var(--danger)" /> {t('mission_detail.modal_refus.title')}
                </div>
                <div className="form-group">
                  <label className="form-label">{t('mission_detail.modal_refus.motif_label')} <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <textarea className="form-control" rows={4} value={motif}
                    onChange={e => setMotif(e.target.value)}
                    placeholder={t('mission_detail.modal_refus.motif_placeholder')} />
                </div>
                {actionError && <div className="error-msg"><AlertTriangle size={14} /> {actionError}</div>}
                <div className="modal-footer">
                  <button className="btn btn-outline" onClick={() => { setRefuseOpen(false); setActionError(''); }}>{t('common.cancel')}</button>
                  <button className="btn btn-danger" onClick={refuser} disabled={actionLoading || !motif.trim()}>
                    {actionLoading ? <span className="loading-spin" style={{ width: 16, height: 16 }} /> : t('mission_detail.modal_refus.confirm_btn')}
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* Modal accord devis (avec modification des montants) */}
        {accordModalOpen && accordModalDevis && (
          <div className="modal-overlay" onClick={() => !accordSaving && setAccordModalOpen(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={18} color="var(--success)" /> {tf('mission_detail.devis_tab.accorder_title', 'الموافقة على عرض', 'Accorder un devis')}
              </div>
              
              {/* Info: Garage et montant actuel */}
              <div style={{ 
                background: 'var(--bg-secondary)', 
                padding: 12, 
                borderRadius: 8, 
                marginBottom: 16,
                fontSize: 13 
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {(accordModalDevis.garage && accordModalDevis.garage.nom) || accordModalDevis.garageNom || t('mission_detail.devis_tab.garage')}
                  </span>
                  <strong style={{ color: 'var(--brand)' }}>
                    {(accordModalDevis.montantTotal != null ? parseFloat(accordModalDevis.montantTotal).toFixed(2) : '0.00')} DH
                  </strong>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {tf('mission_detail.devis_tab.current_amount', 'المبلغ الحالي', 'Montant actuel')}: 
                  {parseFloat(accordModalDevis.montantPieces || 0).toFixed(2)} / 
                  {parseFloat(accordModalDevis.montantPeinture || 0).toFixed(2)} / 
                  {parseFloat(accordModalDevis.montantMainOeuvre || 0).toFixed(2)} DH
                </div>
              </div>

              {/* Champs de saisie des montants accordés */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: 12 }}>
                    {tf('mission_detail.devis_tab.pieces_accordees', 'قطع المتفق عليها', 'Pièces accordées')} (DH)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    value={accordModalForm.montantPieces}
                    onChange={e => setAccordModalForm(p => ({ ...p, montantPieces: parseFloat(e.target.value) || 0 }))}
                    disabled={accordSaving}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: 12 }}>
                    {tf('mission_detail.devis_tab.peinture_accordee', 'الدهان المتفق عليه', 'Peinture accordée')} (DH)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    value={accordModalForm.montantPeinture}
                    onChange={e => setAccordModalForm(p => ({ ...p, montantPeinture: parseFloat(e.target.value) || 0 }))}
                    disabled={accordSaving}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="form-label" style={{ fontSize: 12 }}>
                  {tf('mission_detail.devis_tab.mo_accordee', 'العمالة المتفق عليها', 'Main dʼœuvre accordée')} (DH)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-control"
                  value={accordModalForm.montantMainOeuvre}
                  onChange={e => setAccordModalForm(p => ({ ...p, montantMainOeuvre: parseFloat(e.target.value) || 0 }))}
                  disabled={accordSaving}
                />
              </div>

              {/* Type d'opération */}
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="form-label" style={{ fontSize: 12 }}>
                  {tf('mission_detail.devis_tab.type_op', 'نوع العملية', "Type d'opération")}
                </label>
                <select
                  className="form-control"
                  value={accordModalForm.typeOperation}
                  onChange={e => setAccordModalForm(p => ({ ...p, typeOperation: e.target.value }))}
                  disabled={accordSaving}
                >
                  <option value="REPARATION">{t('mission_detail.devis_tab.type_reparation')}</option>
                  <option value="PIECES_ORIGINE">{t('mission_detail.devis_tab.type_pieces_origine')}</option>
                  <option value="PIECES_ADAPTABLES">{t('mission_detail.devis_tab.type_pieces_adaptables')}</option>
                  <option value="PIECES_OCCASION">{t('mission_detail.devis_tab.type_pieces_occasion')}</option>
                </select>
              </div>

              {/* Montant total accordé (calculé) */}
              <div style={{ 
                background: 'var(--brand-light)', 
                padding: 12, 
                borderRadius: 8, 
                marginBottom: 16,
                textAlign: 'center'
              }}>
                <div style={{ fontSize: 11, color: 'var(--brand)', marginBottom: 4 }}>
                  {tf('mission_detail.devis_tab.montant_total_accorde', 'المبلغ الإجمالي المتفق عليه', 'Montant total accordé')}
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--brand)' }}>
                  {(accordModalForm.montantPieces + accordModalForm.montantPeinture + accordModalForm.montantMainOeuvre).toFixed(2)} DH
                </div>
              </div>

              {/* Observations */}
              <div className="form-group">
                <label className="form-label">
                  {t('mission_detail.devis_tab.observations')}
                </label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={accordModalObservation}
                  onChange={e => setAccordModalObservation(e.target.value)}
                  placeholder={tf('mission_detail.devis_tab.observations_placeholder', 'ملاحظات حول الموافقة على العرض', "Observations sur l'accord du devis")}
                  disabled={accordSaving}
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => !accordSaving && setAccordModalOpen(false)}
                  disabled={accordSaving}
                >
                  {t('common.cancel')}
                </button>
                <button
                  className="btn btn-success"
                  type="button"
                  onClick={confirmAccordDevis}
                  disabled={accordSaving}
                >
                  {accordSaving ? (
                    <span className="loading-spin" style={{ width: 16, height: 16 }} />
                  ) : (
                    <>
                      <Check size={14} /> {t('mission_detail.devis_tab.accord_btn')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Facture Approval Modal */}
        {factureModalOpen && selectedFacture && (
          <div className="modal-overlay" onClick={() => !factureApprovalLoading && setFactureModalOpen(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={18} color="var(--success)" /> {tf('mission_detail.factures_tab.approval_title', 'الموافقة على فاتورة', 'Approuver une facture')}
              </div>
              
              {/* Info: Garage et montant actuel */}
              <div style={{ 
                background: 'var(--bg-secondary)', 
                padding: 12, 
                borderRadius: 8, 
                marginBottom: 16,
                fontSize: 13 
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {(selectedFacture.garage && selectedFacture.garage.nom) || '—'}
                  </span>
                  <strong style={{ color: 'var(--brand)' }}>
                    {(selectedFacture.montant || 0).toFixed(2)} DH
                  </strong>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {tf('mission_detail.factures_tab.current_amount', 'المبلغ الحالي', 'Montant actuel')}: {selectedFacture.montant || 0} DH
                </div>
              </div>

              {/* Montant accordé */}
              <div className="form-group">
                <label className="form-label">
                  {tf('mission_detail.factures_tab.montant_accorde', 'المبلغ الموافق عليه', 'Montant accordé')}
                </label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  placeholder="0.00"
                  value={factureApprovalForm.montantAccorde}
                  onChange={e => setFactureApprovalForm(p => ({ ...p, montantAccorde: e.target.value }))}
                  disabled={factureApprovalLoading}
                />
              </div>

              {/* Observations */}
              <div className="form-group">
                <label className="form-label">
                  {tf('mission_detail.factures_tab.observations', 'ملاحظات', 'Observations')}
                </label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={factureApprovalForm.observation}
                  onChange={e => setFactureApprovalForm(p => ({ ...p, observation: e.target.value }))}
                  placeholder={tf('mission_detail.factures_tab.observations_placeholder', 'ملاحظات حول الموافقة', "Observations sur l'approbation")}
                  disabled={factureApprovalLoading}
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => !factureApprovalLoading && setFactureModalOpen(false)}
                  disabled={factureApprovalLoading}
                >
                  {t('common.cancel')}
                </button>
                <button
                  className="btn btn-success"
                  type="button"
                  onClick={approveFacture}
                  disabled={factureApprovalLoading}
                >
                  {factureApprovalLoading ? (
                    <span className="loading-spin" style={{ width: 16, height: 16 }} />
                  ) : (
                    <>
                      <Check size={14} /> {tf('mission_detail.factures_tab.approve_btn', 'موافق', 'Approuver')}
                    </>
                  )}
                </button>
                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={() => {
                    const motif = prompt(tf('mission_detail.factures_tab.reject_prompt', 'سبب الرفض:', 'Motif du rejet:'));
                    if (motif) rejectFacture(motif);
                  }}
                  disabled={factureApprovalLoading}
                >
                  <XCircle size={14} /> {tf('mission_detail.factures_tab.reject_btn', 'رفض', 'Rejeter')}
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      );
    }
