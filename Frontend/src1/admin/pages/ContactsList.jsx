import React, { useState, useEffect, useCallback } from 'react';
import { getAllContacts } from '../../services/contact.service';
import { formatDate } from '../../utils/apiUtils';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ContactsList = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchContacts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await getAllContacts();
            setContacts(Array.isArray(result) ? result : []);
        } catch (err) {
            setError(err);
            setContacts([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchContacts();
    }, [fetchContacts]);

    if (loading) return <AdminLayout><LoadingSpinner /></AdminLayout>;

    return (
        <AdminLayout>
            <div className="admin-contacts-list">
                <h1 style={{ fontSize: '28px', marginBottom: '30px', color: '#2c3e50' }}>Contact Messages</h1>
                <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Name</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Email</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Subject</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Date</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contacts && contacts.length > 0 ? (
                                contacts.map((contact) => (
                                    <tr key={contact._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '12px' }}>{contact.name}</td>
                                        <td style={{ padding: '12px' }}>{contact.email}</td>
                                        <td style={{ padding: '12px' }}>{contact.subject}</td>
                                        <td style={{ padding: '12px' }}>{formatDate(contact.createdAt)}</td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <button style={{ padding: '6px 12px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>No contacts found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
};

export default ContactsList;

