import React, { useState, useEffect } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const FeesList = () => {
    const [loading, setLoading] = useState(false);
    const [fees, setFees] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchFees();
    }, []);

    const fetchFees = async () => {
        try {
            setLoading(true);
            const response = await fetch('/bck/fees');
            const result = await response.json();
            
            if (result.success) {
                setFees(result.data);
            } else {
                setError('Failed to load fees');
            }
        } catch (err) {
            setError('Error loading fees');
            console.error('Error fetching fees:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this fee?')) {
            try {
                const response = await fetch(`/bck/fees/${id}`, {
                    method: 'DELETE',
                });
                const result = await response.json();
                
                if (result.success) {
                    setFees(fees.filter(fee => fee._id !== id));
                } else {
                    setError('Failed to delete fee');
                }
            } catch (err) {
                setError('Error deleting fee');
                console.error('Error deleting fee:', err);
            }
        }
    };

    if (loading) return <AdminLayout><LoadingSpinner /></AdminLayout>;

    return (
        <AdminLayout>
            <div className="admin-fees-list">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h2>Fees Management</h2>
                    <button 
                        onClick={() => window.location.href = '/admin/fees/create'}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer'
                        }}
                    >
                        Add New Fee
                    </button>
                </div>

                {error && (
                    <div style={{ 
                        padding: '10px', 
                        backgroundColor: '#f8d7da', 
                        color: '#721c24', 
                        borderRadius: '5px', 
                        marginBottom: '20px' 
                    }}>
                        {error}
                    </div>
                )}

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa' }}>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Title</th>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Amount</th>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Currency</th>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Category</th>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Status</th>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fees.map((fee) => (
                                <tr key={fee._id}>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{fee.title}</td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{fee.amount}</td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{fee.currency}</td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{fee.category}</td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                                        <span style={{
                                            padding: '4px 8px',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            backgroundColor: fee.status === 'active' ? '#28a745' : '#6c757d',
                                            color: 'white'
                                        }}>
                                            {fee.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                                        <button 
                                            onClick={() => window.location.href = `/admin/fees/edit/${fee._id}`}
                                            style={{
                                                marginRight: '8px',
                                                padding: '6px 12px',
                                                backgroundColor: '#007bff',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '3px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Edit
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(fee._id)}
                                            style={{
                                                padding: '6px 12px',
                                                backgroundColor: '#dc3545',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '3px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {fees.length === 0 && !loading && (
                    <div style={{ 
                        textAlign: 'center', 
                        padding: '40px', 
                        color: '#6c757d',
                        fontSize: '16px' 
                    }}>
                        No fees found. Click "Add New Fee" to create one.
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default FeesList;
