import React from 'react';
import AdminLayout from '../layouts/AdminLayout';

const ComplaintsList = () => {
    return (
        <AdminLayout>
            <div className="admin-complaints-list">
                <h1 style={{ fontSize: '28px', marginBottom: '30px', color: '#2c3e50' }}>Complaints & Feedback</h1>
                <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    <p style={{ textAlign: 'center', color: '#666' }}>Complaints list - To be implemented</p>
                </div>
            </div>
        </AdminLayout>
    );
};

export default ComplaintsList;



