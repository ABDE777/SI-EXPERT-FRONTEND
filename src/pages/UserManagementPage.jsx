import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../api';
import { showSuccess, showError, showWarning } from '../components/Notification';
import { Users, PlusCircle, Edit2, Trash2, Search, Shield, Mail, Phone, UserCheck, UserX, Save, X } from 'lucide-react';

export default function UserManagementPage() {
    const { t } = useTranslation();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');

    // Form state
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        nom: '',
        prenom: '',
        telephone: '',
        role: 'ROLE_EXPERT',
        actif: true,
        // Specific fields
        numeroAgrement: '',
        zoneIntervention: '',
        service: '',
        niveauAcces: '',
        departement: ''
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const response = await api.get('/users');
            // Ensure response.data is always an array
            setUsers(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error('Error loading users:', err);
            // Set empty array on error
            setUsers([]);
            // Show error notification if user has access to see this error
            showError(err.response?.data?.message || 'Erreur lors du chargement des utilisateurs');
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter(u => {
        const matchesSearch =
            u.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;

        return matchesSearch && matchesRole;
    });

    const openForm = (user = null) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                email: user.email || '',
                password: '', // Don't populate password for security
                nom: user.nom || '',
                prenom: user.prenom || '',
                telephone: user.telephone || '',
                role: user.role || 'ROLE_EXPERT',
                actif: user.actif !== false,
                numeroAgrement: user.numeroAgrement || '',
                zoneIntervention: user.zoneIntervention || '',
                service: user.service || '',
                niveauAcces: user.niveauAcces || '',
                departement: user.departement || ''
            });
        } else {
            setEditingUser(null);
            setFormData({
                email: '',
                password: '',
                nom: '',
                prenom: '',
                telephone: '',
                role: 'ROLE_EXPERT',
                actif: true,
                numeroAgrement: '',
                zoneIntervention: '',
                service: '',
                niveauAcces: '',
                departement: ''
            });
        }
        setIsFormOpen(true);
        setError('');
    };

    const closeForm = () => {
        setIsFormOpen(false);
        setEditingUser(null);
        setFormData({
            email: '',
            password: '',
            nom: '',
            prenom: '',
            telephone: '',
            role: 'ROLE_EXPERT',
            actif: true,
            numeroAgrement: '',
            zoneIntervention: '',
            service: '',
            niveauAcces: '',
            departement: ''
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const userData = {
                ...formData,
                // Only include password if it's provided (for new users or password change)
                ...(formData.password ? { password: formData.password } : {})
            };

            if (editingUser) {
                // Update existing user
                await api.put(`/users/${editingUser.id}`, userData);
            } else {
                // Create new user - password required
                if (!formData.password) {
                    throw new Error('Password is required for new user');
                }
                await api.post('/users', userData);
            }

            closeForm();
            loadUsers();
            showSuccess(editingUser ? 'Utilisateur modifié avec succès' : 'Utilisateur créé avec succès');
        } catch (err) {
            setError(err.response?.data?.message || t('common.error'));
            showError(err.response?.data?.message || t('common.error'));
        } finally {
            setSaving(false);
        }
    };

    const toggleUserActive = async (userId, currentStatus) => {
        try {
            await api.patch(`/users/${userId}/actif`, { actif: !currentStatus });
            loadUsers();
            showSuccess(`Utilisateur ${!currentStatus ? 'activé' : 'désactivé'} avec succès`);
        } catch (err) {
            showError(err.response?.data?.message || t('common.error'));
        }
    };

    const handleDelete = async (userId) => {
        if (!confirm(t('users.confirm_delete') || 'Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
            return;
        }

        try {
            await api.delete(`/users/${userId}`);
            loadUsers();
            showSuccess('Utilisateur supprimé avec succès');
        } catch (err) {
            showError(err.response?.data?.message || t('common.error'));
        }
    };

    const getRoleBadgeClass = (role) => {
        switch (role) {
            case 'ROLE_ADMIN': return 'badge-purple';
            case 'ROLE_GESTIONNAIRE': return 'badge-blue';
            case 'ROLE_EXPERT': return 'badge-green';
            default: return 'badge-gray';
        }
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'ROLE_ADMIN': return t('roles.admin') || 'Administrateur';
            case 'ROLE_GESTIONNAIRE': return t('roles.gestionnaire') || 'Gestionnaire';
            case 'ROLE_EXPERT': return t('roles.expert') || 'Expert';
            default: return role;
        }
    };

    return (
        <div className="page">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1>{t('users.title') || 'Gestion des Utilisateurs'}</h1>
                    <p>{t('users.subtitle') || 'Gérez les comptes utilisateurs et les rôles'}</p>
                </div>
                <button className="btn btn-primary" onClick={() => openForm()}>
                    <PlusCircle size={16} />
                    {t('users.add_btn') || 'Ajouter un utilisateur'}
                </button>
            </div>

            {/* Filters */}
            <div className="card mb-4">
                <div className="card-body">
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <Search size={18} color="var(--text-muted)" />
                        <input
                            type="text"
                            placeholder={t('users.search_placeholder') || 'Rechercher par nom, prénom ou email...'}
                            className="form-control"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ flex: 1, border: 'none', outline: 'none' }}
                        />
                        <select
                            className="form-control"
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            style={{ width: 200 }}
                        >
                            <option value="ALL">{t('users.all_roles') || 'Tous les rôles'}</option>
                            <option value="ROLE_ADMIN">{t('roles.admin') || 'Administrateur'}</option>
                            <option value="ROLE_GESTIONNAIRE">{t('roles.gestionnaire') || 'Gestionnaire'}</option>
                            <option value="ROLE_EXPERT">{t('roles.expert') || 'Expert'}</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
                <div className="stat-card blue">
                    <div className="stat-icon"><Users size={22} strokeWidth={1.5} /></div>
                    <div className="stat-value">{users.length}</div>
                    <div className="stat-label">{t('users.total') || 'Total Utilisateurs'}</div>
                </div>
                <div className="stat-card purple">
                    <div className="stat-icon"><Shield size={22} strokeWidth={1.5} /></div>
                    <div className="stat-value">{users.filter(u => u.role === 'ROLE_ADMIN').length}</div>
                    <div className="stat-label">{t('roles.admin') || 'Admins'}</div>
                </div>
                <div className="stat-card blue">
                    <div className="stat-icon"><Users size={22} strokeWidth={1.5} /></div>
                    <div className="stat-value">{users.filter(u => u.role === 'ROLE_GESTIONNAIRE').length}</div>
                    <div className="stat-label">{t('roles.gestionnaire') || 'Gestionnaires'}</div>
                </div>
                <div className="stat-card green">
                    <div className="stat-icon"><Users size={22} strokeWidth={1.5} /></div>
                    <div className="stat-value">{users.filter(u => u.role === 'ROLE_EXPERT').length}</div>
                    <div className="stat-label">{t('roles.expert') || 'Experts'}</div>
                </div>
            </div>

            {/* Users List */}
            {loading ? (
                <div className="empty-state">
                    <span className="loading-spin" style={{ width: 32, height: 32 }} />
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon"><Users size={40} strokeWidth={1} /></div>
                    <p>{searchTerm || roleFilter !== 'ALL' ? t('users.no_results') : t('users.empty')}</p>
                    {!searchTerm && roleFilter === 'ALL' && (
                        <button className="btn btn-primary" onClick={() => openForm()}>
                            <PlusCircle size={16} /> {t('users.add_btn')}
                        </button>
                    )}
                </div>
            ) : (
                <div className="card">
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>{t('users.table.nom') || 'Nom'}</th>
                                    <th>{t('users.table.email') || 'Email'}</th>
                                    <th>{t('users.table.telephone') || 'Téléphone'}</th>
                                    <th>{t('users.table.role') || 'Rôle'}</th>
                                    <th>{t('users.table.statut') || 'Statut'}</th>
                                    <th style={{ width: 120 }}>{t('common.actions') || 'Actions'}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map(user => (
                                    <tr key={user.id}>
                                        <td>
                                            <strong>{user.nom}</strong><br />
                                            <span className="text-muted" style={{ fontSize: 12 }}>{user.prenom}</span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <Mail size={14} color="var(--text-muted)" />
                                                <a href={`mailto:${user.email}`} style={{ color: 'var(--brand)', textDecoration: 'none' }}>
                                                    {user.email}
                                                </a>
                                            </div>
                                        </td>
                                        <td>
                                            {user.telephone && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <Phone size={14} color="var(--text-muted)" />
                                                    <a href={`tel:${user.telephone}`} style={{ color: 'var(--brand)', textDecoration: 'none' }}>
                                                        {user.telephone}
                                                    </a>
                                                </div>
                                            )}
                                        </td>
                                        <td>
                                            <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                                                {getRoleLabel(user.role)}
                                            </span>
                                        </td>
                                        <td>
                                            {user.actif ? (
                                                <span className="badge badge-green" style={{ gap: 4 }}>
                                                    <UserCheck size={12} /> {t('common.active') || 'Actif'}
                                                </span>
                                            ) : (
                                                <span className="badge badge-red" style={{ gap: 4 }}>
                                                    <UserX size={12} /> {t('common.inactive') || 'Inactif'}
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 8 }}>
                                                <button
                                                    className="btn btn-sm btn-outline"
                                                    onClick={() => openForm(user)}
                                                    title={t('common.edit') || 'Modifier'}
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline"
                                                    onClick={() => toggleUserActive(user.id, user.actif)}
                                                    title={user.actif ? (t('users.deactivate') || 'Désactiver') : (t('users.activate') || 'Activer')}
                                                >
                                                    {user.actif ? <UserX size={14} /> : <UserCheck size={14} />}
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleDelete(user.id)}
                                                    title={t('common.delete') || 'Supprimer'}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Form Modal */}
            {isFormOpen && (
                <div className="modal-overlay" onClick={closeForm}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 700 }}>
                        <div className="modal-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Users size={18} />
                                {editingUser ? (t('users.edit_title') || 'Modifier l\'utilisateur') : (t('users.add_title') || 'Ajouter un utilisateur')}
                            </span>
                            <button className="btn btn-sm btn-outline" onClick={closeForm}>
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gap: 16, maxHeight: '60vh', overflowY: 'auto', paddingRight: 8 }}>
                                {error && (
                                    <div className="error-msg" style={{ margin: 0 }}>
                                        {error}
                                    </div>
                                )}

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <div className="form-group">
                                        <label className="form-label">
                                            {t('users.form.nom_label') || 'Nom'} <span style={{ color: 'var(--danger)' }}>*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.nom}
                                            onChange={(e) => setFormData(p => ({ ...p, nom: e.target.value }))}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">
                                            {t('users.form.prenom_label') || 'Prénom'} <span style={{ color: 'var(--danger)' }}>*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.prenom}
                                            onChange={(e) => setFormData(p => ({ ...p, prenom: e.target.value }))}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        {t('users.form.email_label') || 'Email'} <span style={{ color: 'var(--danger)' }}>*</span>
                                    </label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={formData.email}
                                        onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                                        required
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <div className="form-group">
                                        <label className="form-label">
                                            {t('users.form.telephone_label') || 'Téléphone'}
                                        </label>
                                        <input
                                            type="tel"
                                            className="form-control"
                                            value={formData.telephone}
                                            onChange={(e) => setFormData(p => ({ ...p, telephone: e.target.value }))}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">
                                            {t('users.form.role_label') || 'Rôle'} <span style={{ color: 'var(--danger)' }}>*</span>
                                        </label>
                                        <select
                                            className="form-control"
                                            value={formData.role}
                                            onChange={(e) => setFormData(p => ({ ...p, role: e.target.value }))}
                                            required
                                        >
                                            <option value="ROLE_EXPERT">{t('roles.expert') || 'Expert'}</option>
                                            <option value="ROLE_GESTIONNAIRE">{t('roles.gestionnaire') || 'Gestionnaire'}</option>
                                            <option value="ROLE_ADMIN">{t('roles.admin') || 'Administrateur'}</option>
                                        </select>
                                    </div>
                                </div>

                                {!editingUser && (
                                    <div className="form-group">
                                        <label className="form-label">
                                            {t('users.form.password_label') || 'Mot de passe'} <span style={{ color: 'var(--danger)' }}>*</span>
                                        </label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            value={formData.password}
                                            onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))}
                                            required={!editingUser}
                                            minLength={6}
                                        />
                                    </div>
                                )}

                                {editingUser && (
                                    <div className="form-group">
                                        <label className="form-label">
                                            {t('users.form.new_password_label') || 'Nouveau mot de passe (laisser vide pour conserver)'}
                                        </label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            value={formData.password}
                                            onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))}
                                            placeholder={t('users.form.new_password_placeholder') || '********'}
                                        />
                                    </div>
                                )}

                                {/* Role-specific fields */}
                                {formData.role === 'ROLE_EXPERT' && (
                                    <>
                                        <div className="form-group">
                                            <label className="form-label">{t('users.form.numero_agrement_label') || 'Numéro d\'agrément'}</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.numeroAgrement}
                                                onChange={(e) => setFormData(p => ({ ...p, numeroAgrement: e.target.value }))}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{t('users.form.zone_intervention_label') || 'Zone d\'intervention'}</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.zoneIntervention}
                                                onChange={(e) => setFormData(p => ({ ...p, zoneIntervention: e.target.value }))}
                                            />
                                        </div>
                                    </>
                                )}

                                {formData.role === 'ROLE_GESTIONNAIRE' && (
                                    <div className="form-group">
                                        <label className="form-label">{t('users.form.service_label') || 'Service'}</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.service}
                                            onChange={(e) => setFormData(p => ({ ...p, service: e.target.value }))}
                                        />
                                    </div>
                                )}

                                {formData.role === 'ROLE_ADMIN' && (
                                    <>
                                        <div className="form-group">
                                            <label className="form-label">{t('users.form.niveau_acces_label') || 'Niveau d\'accès'}</label>
                                            <select
                                                className="form-control"
                                                value={formData.niveauAcces}
                                                onChange={(e) => setFormData(p => ({ ...p, niveauAcces: e.target.value }))}
                                            >
                                                <option value="FULL">Complet</option>
                                                <option value="PARTIAL">Partiel</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{t('users.form.departement_label') || 'Département'}</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.departement}
                                                onChange={(e) => setFormData(p => ({ ...p, departement: e.target.value }))}
                                            />
                                        </div>
                                    </>
                                )}

                                <div className="form-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.actif}
                                            onChange={(e) => setFormData(p => ({ ...p, actif: e.target.checked }))}
                                        />
                                        <span>{t('users.form.actif_label') || 'Utilisateur actif'}</span>
                                    </label>
                                </div>
                            </div>

                            <div className="modal-footer" style={{ marginTop: 24 }}>
                                <button type="button" className="btn btn-outline" onClick={closeForm}>
                                    {t('common.cancel') || 'Annuler'}
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>
                                    {saving
                                        ? <span className="loading-spin" style={{ width: 16, height: 16 }} />
                                        : <><Save size={14} /> {editingUser ? (t('common.update') || 'Mettre à jour') : (t('common.create') || 'Créer')}</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
