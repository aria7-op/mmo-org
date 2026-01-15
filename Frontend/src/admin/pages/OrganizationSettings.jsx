import React, { useEffect, useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import OrganizationProfileFormModal from '../components/OrganizationProfileFormModal';
import { getOrganization } from '../../services/organization.service';
import { useQueryClient } from '@tanstack/react-query';

const OrganizationSettings = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);
  const [serverData, setServerData] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getOrganization();
        if (data) {
          setServerData(data);
        }
      } catch (e) {
        // Keep defaults for create
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (data) => {
    // Invalidate related queries after save
    queryClient.invalidateQueries({ queryKey: ['organization'] });
    queryClient.invalidateQueries({ queryKey: ['organizationProfile','main'] });
    queryClient.invalidateQueries({ queryKey: ['organizationProfile'] });
    
    // Reload server data
    try {
      const updatedData = await getOrganization();
      setServerData(updatedData);
    } catch (e) {
      console.error('Failed to reload data:', e);
    }
    
    setIsModalOpen(false);
  };

  return (
    <AdminLayout>
      <div className="admin-organization-settings">
        <h1 style={{ fontSize: '28px', marginBottom: '20px', color: '#2c3e50' }}>
          Organization Profile & Settings
          {serverData && (
            <span style={{ fontSize: '14px', color: '#666', marginLeft: '10px' }}>
              (ID: {serverData._id})
            </span>
          )}
        </h1>
        
        {loading ? (
          <div>Loading...</div>
        ) : (
          <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <p style={{ marginBottom: '20px', color: '#666' }}>
              Manage your organization profile information including name, registration details, and structure.
            </p>
            
            <button
              onClick={() => setIsModalOpen(true)}
              style={{
                padding: '12px 24px',
                background: '#0f68bb',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#0d5ba0'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#0f68bb'}
            >
              {serverData ? 'Edit Organization Profile' : 'Create Organization Profile'}
            </button>

            {serverData && (
              <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #e5e7eb' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#374151' }}>Current Information</h3>
                <div style={{ display: 'grid', gap: '8px', fontSize: '14px' }}>
                  <div><strong>Name:</strong> {serverData.organizationName?.en || 'Not set'}</div>
                  <div><strong>Registration Number:</strong> {serverData.registrationNumber || 'Not set'}</div>
                  <div><strong>Registration Date:</strong> {serverData.registrationDate ? new Date(serverData.registrationDate).toLocaleDateString() : 'Not set'}</div>
                  <div><strong>Last Updated:</strong> {serverData.updatedAt ? new Date(serverData.updatedAt).toLocaleString() : 'Never'}</div>
                </div>
              </div>
            )}
          </div>
        )}

        <OrganizationProfileFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          isEdit={!!serverData}
          initialData={serverData}
        />
      </div>
    </AdminLayout>
  );
};

export default OrganizationSettings;



