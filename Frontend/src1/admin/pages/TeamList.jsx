import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTeamMembers } from '../../hooks/useTeam';
import { deleteTeamMember } from '../../services/team.service';
import { formatMultilingualContent, getImageUrlFromObject } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const TeamList = () => {
    const { t, i18n } = useTranslation();
    const location = useLocation();

    const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
    const filter = query.get('filter');

    const baseParams = useMemo(() => {
        if (!filter) return {};
        const roleMap = { board: 'Board', executive: 'Executive', management: 'Management' };
        const role = roleMap[filter.toLowerCase()];
        if (!role) return {};
        return { role, active: true, status: 'Published' };
    }, [filter]);

    const { teamMembers, loading, refetch } = useTeamMembers(baseParams);
    const [deleting, setDeleting] = useState(null);

    const handleDelete = async (id) => {
        if (!window.confirm(t('admin.deleteTeamMemberConfirm', 'Are you sure you want to delete this team member?'))) {
            return;
        }

        setDeleting(id);
        try {
            const token = localStorage.getItem('authToken');
            await deleteTeamMember(id, token);
            showSuccessToast(t('admin.teamMemberDeleted', 'Team member deleted successfully'));
            refetch();
        } catch (error) {
            console.error('Delete error:', error);
            showErrorToast(error.message || 'Failed to delete team member');
        } finally {
            setDeleting(null);
        }
    };

    if (loading) return <AdminLayout><LoadingSpinner /></AdminLayout>;

    return (
        <AdminLayout>
            <div className="admin-team-list">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>
                        {filter === 'board' ? t('admin.boardOfDirectors','Board of Directors') : filter === 'executive' ? t('admin.executiveTeam','Executive Team') : t('admin.team','Team Members')}
                    </h1>
                    <Link to="/admin/team/create" style={{ padding: '10px 20px', backgroundColor: '#0f68bb', color: '#fff', textDecoration: 'none', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <i className="fas fa-plus"></i> Add Team Member
                    </Link>
                </div>
                <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Photo</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Name</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Role</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Position</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Department</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Bio</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {teamMembers && teamMembers.length > 0 ? (
                                teamMembers.map((member) => {
                                    // Get image URL - check image object first, then imageUrl, then photo (for backward compatibility)
                                    const imageUrl = member.image 
                                        ? getImageUrlFromObject(member.image) 
                                        : member.imageUrl 
                                        ? getImageUrlFromObject(member.imageUrl) 
                                        : member.photo 
                                        ? getImageUrlFromObject(member.photo) 
                                        : null;
                                    
                                    return (
                                        <tr key={member._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                            <td style={{ padding: '12px' }}>
                                                {imageUrl ? (
                                                    <img 
                                                        src={imageUrl} 
                                                        alt={formatMultilingualContent(member.name, i18n.language) || 'Team member'} 
                                                        style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} 
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: '#e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: '12px' }}>
                                                        No Image
                                                    </div>
                                                )}
                                            </td>
                                            <td style={{ padding: '12px' }}>{formatMultilingualContent(member.name, i18n.language)}</td>
                                            <td style={{ padding: '12px' }}>{member.role}</td>
                                            <td style={{ padding: '12px' }}>{formatMultilingualContent(member.position, i18n.language)}</td>
                                            <td style={{ padding: '12px' }}>{formatMultilingualContent(member.department, i18n.language) || '-'}</td>
                                            <td style={{ padding: '12px', maxWidth: '300px' }}>
                                                {formatMultilingualContent(member.bio, i18n.language) ? (
                                                    <span style={{ 
                                                        display: 'block', 
                                                        overflow: 'hidden', 
                                                        textOverflow: 'ellipsis', 
                                                        whiteSpace: 'nowrap',
                                                        fontSize: '13px',
                                                        color: '#666'
                                                    }} title={formatMultilingualContent(member.bio, i18n.language)}>
                                                        {formatMultilingualContent(member.bio, i18n.language)}
                                                    </span>
                                                ) : (
                                                    <span style={{ color: '#999', fontSize: '13px' }}>-</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                {member.status ? (
                                                    <span style={{
                                                        padding: '4px 12px',
                                                        borderRadius: '12px',
                                                        fontSize: '12px',
                                                        fontWeight: '500',
                                                        backgroundColor: member.status === 'Published' ? '#d4edda' : member.status === 'Draft' ? '#fff3cd' : '#f8d7da',
                                                        color: member.status === 'Published' ? '#155724' : member.status === 'Draft' ? '#856404' : '#721c24',
                                                        display: 'inline-block'
                                                    }}>
                                                        {member.status}
                                                    </span>
                                                ) : (
                                                    <span style={{ color: '#999', fontSize: '13px' }}>-</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                                                    <Link 
                                                        to={`/admin/team/edit/${member._id}`} 
                                                        style={{ 
                                                            padding: '6px 12px', 
                                                            backgroundColor: '#3498db', 
                                                            color: '#fff', 
                                                            textDecoration: 'none', 
                                                            borderRadius: '4px', 
                                                            fontSize: '12px',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            transition: 'background-color 0.2s'
                                                        }}
                                                        onMouseEnter={(e) => e.target.style.backgroundColor = '#2980b9'}
                                                        onMouseLeave={(e) => e.target.style.backgroundColor = '#3498db'}
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </Link>
                                                    <button 
                                                        onClick={() => handleDelete(member._id)} 
                                                        disabled={deleting === member._id}
                                                        style={{ 
                                                            padding: '6px 12px', 
                                                            backgroundColor: deleting === member._id ? '#95a5a6' : '#e74c3c', 
                                                            color: '#fff', 
                                                            border: 'none', 
                                                            borderRadius: '4px', 
                                                            cursor: deleting === member._id ? 'not-allowed' : 'pointer', 
                                                            fontSize: '12px',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            transition: 'background-color 0.2s'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            if (deleting !== member._id) {
                                                                e.target.style.backgroundColor = '#c0392b';
                                                            }
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            if (deleting !== member._id) {
                                                                e.target.style.backgroundColor = '#e74c3c';
                                                            }
                                                        }}
                                                    >
                                                        {deleting === member._id ? (
                                                            <i className="fas fa-spinner fa-spin"></i>
                                                        ) : (
                                                            <i className="fas fa-trash"></i>
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr><td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>No team members found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
};

export default TeamList;

