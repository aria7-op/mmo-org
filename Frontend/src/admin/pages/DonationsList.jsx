import React, { useState, useEffect } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getAllDonations } from '../../services/donations.service';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

const DonationsList = () => {
    const { t } = useTranslation();
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pagination, setPagination] = useState({});
    const itemsPerPage = 10;

    useEffect(() => {
        fetchDonations();
    }, [currentPage]);

    const fetchDonations = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await getAllDonations({ page: currentPage, limit: itemsPerPage });
            setDonations(response.data || []);
            setPagination(response.pagination || {});
        } catch (err) {
            setError(err.message || 'Failed to fetch donations');
            toast.error(err.message || 'Failed to fetch donations');
        } finally {
            setLoading(false);
        }
    };

    const handleExportCSV = () => {
        if (donations.length === 0) {
            toast.info('No donations to export');
            return;
        }

        const headers = ['Donor Name', 'Email', 'Amount', 'Currency', 'Payment Method', 'Period', 'City', 'Country', 'Date', 'Status'];
        const rows = donations.map(d => [
            d.donorName || '',
            d.donorEmail || '',
            d.amount || 0,
            d.currency || 'USD',
            d.paymentMethod || '',
            d.period || '',
            d.city || '',
            d.country || '',
            new Date(d.createdAt).toLocaleDateString(),
            d.paymentStatus || 'pending'
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
        element.setAttribute('download', `donations_${new Date().toISOString().split('T')[0]}.csv`);
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        toast.success('Donations exported successfully');
    };

    // Format donor name - split if it's a single field
    const formatDonorName = (fullName) => {
        if (!fullName) return '-';
        return fullName;
    };

    // Format payment method for display
    const formatPaymentMethod = (method) => {
        const methods = {
            'credit-card': 'Credit Card',
            'paypal': 'PayPal',
            'bank-transfer': 'Bank Transfer',
            'dbt': 'Direct Bank Transfer',
            'cp': 'Crypto Payment',
            'pp': 'PayPal'
        };
        return methods[method] || method || '-';
    };

    // Format payment status with color coding
    const formatPaymentStatus = (status) => {
        const statusStyles = {
            'completed': { bg: '#e6f4ea', color: '#137333', text: 'Completed' },
            'pending': { bg: '#fef7e0', color: '#f9ab00', text: 'Pending' },
            'failed': { bg: '#fce8e6', color: '#c5221f', text: 'Failed' },
            'cancelled': { bg: '#f1f3f4', color: '#5f6368', text: 'Cancelled' }
        };
        
        const style = statusStyles[status] || { bg: '#f1f3f4', color: '#5f6368', text: status || '-' };
        
        return (
            <span style={{
                background: style.bg,
                color: style.color,
                padding: '4px 10px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 600,
                display: 'inline-block',
                textTransform: 'capitalize'
            }}>
                {style.text}
            </span>
        );
    };

    if (loading && donations.length === 0) {
        return (
            <AdminLayout>
                <div style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <LoadingSpinner />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="admin-donations-list">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h1 style={{ fontSize: '28px', color: '#2c3e50', margin: 0 }}>Donations Management</h1>
                    <button
                        onClick={handleExportCSV}
                        style={{
                            background: '#0f68bb',
                            color: '#fff',
                            border: 'none',
                            padding: '10px 20px',
                            borderRadius: 6,
                            cursor: 'pointer',
                            fontSize: 14,
                            fontWeight: 600
                        }}
                        onMouseEnter={(e) => e.target.style.background = '#0d5ba0'}
                        onMouseLeave={(e) => e.target.style.background = '#0f68bb'}
                    >
                        <i className="fas fa-download" style={{ marginRight: 8 }}></i>
                        Export CSV
                    </button>
                </div>

                {error && (
                    <div style={{
                        background: '#fee',
                        color: '#c33',
                        padding: '15px',
                        borderRadius: 6,
                        marginBottom: 20,
                        border: '1px solid #fcc'
                    }}>
                        {error}
                    </div>
                )}

                {donations.length === 0 ? (
                    <div style={{ backgroundColor: '#fff', padding: '40px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', textAlign: 'center' }}>
                        <p style={{ color: '#999', fontSize: 16 }}>No donations found</p>
                    </div>
                ) : (
                    <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                                        <th style={{ padding: '15px', textAlign: 'left', fontWeight: 600, color: '#333' }}>Donor Name</th>
                                        <th style={{ padding: '15px', textAlign: 'left', fontWeight: 600, color: '#333' }}>Email</th>
                                        <th style={{ padding: '15px', textAlign: 'left', fontWeight: 600, color: '#333' }}>Amount</th>
                                        <th style={{ padding: '15px', textAlign: 'left', fontWeight: 600, color: '#333' }}>Payment Method</th>
                                        <th style={{ padding: '15px', textAlign: 'left', fontWeight: 600, color: '#333' }}>Status</th>
                                        <th style={{ padding: '15px', textAlign: 'left', fontWeight: 600, color: '#333' }}>Period</th>
                                        <th style={{ padding: '15px', textAlign: 'left', fontWeight: 600, color: '#333' }}>Location</th>
                                        <th style={{ padding: '15px', textAlign: 'left', fontWeight: 600, color: '#333' }}>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {donations.map((donation, idx) => (
                                        <tr key={donation._id || idx} style={{ borderBottom: '1px solid #eee' }}>
                                            <td style={{ padding: '12px 15px', color: '#333' }}>
                                                {formatDonorName(donation.donorName)}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#333' }}>
                                                {donation.donorEmail || '-'}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#0f68bb', fontWeight: 600 }}>
                                                {donation.currency || 'USD'} {donation.amount?.toFixed(2) || '0.00'}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#666' }}>
                                                <span style={{
                                                    background: '#e9f0ff',
                                                    color: '#0f68bb',
                                                    padding: '4px 10px',
                                                    borderRadius: 12,
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                    display: 'inline-block',
                                                    textTransform: 'capitalize'
                                                }}>
                                                    {formatPaymentMethod(donation.paymentMethod)}
                                                </span>
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#666' }}>
                                                {formatPaymentStatus(donation.paymentStatus)}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#666', textTransform: 'capitalize' }}>
                                                {donation.period?.replace('_', ' ') || '-'}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#666' }}>
                                                {[donation.city, donation.country].filter(Boolean).join(', ') || '-'}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#999', fontSize: 13 }}>
                                                {donation.createdAt ? new Date(donation.createdAt).toLocaleDateString() : '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {(pagination.totalPages > 1 || pagination.hasNextPage || pagination.hasPrevPage) && (
                            <div style={{ 
                                padding: '15px', 
                                background: '#f9f9f9', 
                                borderTop: '1px solid #eee',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <div style={{ color: '#666', fontSize: 14 }}>
                                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, pagination.totalDocs || donations.length)} of {pagination.totalDocs || donations.length} donations
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={!pagination.hasPrevPage || currentPage <= 1}
                                        style={{
                                            padding: '8px 12px',
                                            background: (!pagination.hasPrevPage || currentPage <= 1) ? '#e9ecef' : '#0f68bb',
                                            color: (!pagination.hasPrevPage || currentPage <= 1) ? '#6c757d' : '#fff',
                                            border: 'none',
                                            borderRadius: 4,
                                            cursor: (!pagination.hasPrevPage || currentPage <= 1) ? 'not-allowed' : 'pointer',
                                            fontWeight: 500
                                        }}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => setCurrentPage(prev => (pagination.hasNextPage ? prev + 1 : prev))}
                                        disabled={!pagination.hasNextPage}
                                        style={{
                                            padding: '8px 12px',
                                            background: !pagination.hasNextPage ? '#e9ecef' : '#0f68bb',
                                            color: !pagination.hasNextPage ? '#6c757d' : '#fff',
                                            border: 'none',
                                            borderRadius: 4,
                                            cursor: !pagination.hasNextPage ? 'not-allowed' : 'pointer',
                                            fontWeight: 500
                                        }}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default DonationsList;