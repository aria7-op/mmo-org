/**
 * Admin Layout
 * Main layout for admin panel with sidebar and header
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import AdminSidebar from '../components/AdminSidebar';
import AdminHeader from '../components/AdminHeader';

const AdminLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { user, logout } = useAuth();
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/admin/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    return (
        <div 
            className={`admin-layout ${isRTL ? 'rtl-direction' : ''}`} 
            style={{ 
                display: 'flex', 
                minHeight: '100vh', 
                backgroundColor: '#f5f5f5',
                direction: isRTL ? 'rtl' : 'ltr'
            }}
        >
            <AdminSidebar isOpen={sidebarOpen} currentPath={location.pathname} isRTL={isRTL} />
            <div 
                className="admin-main-content" 
                style={{ 
                    flex: 1, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    [isRTL ? 'marginRight' : 'marginLeft']: sidebarOpen ? '250px' : '0',
                    transition: isRTL ? 'margin-right 0.3s' : 'margin-left 0.3s'
                }}
            >
                <AdminHeader 
                    user={user} 
                    onLogout={handleLogout}
                    onToggleSidebar={toggleSidebar}
                    isRTL={isRTL}
                    style={{ zIndex: 1001 }}
                />
                <main className="admin-content" style={{ flex: 1, padding: '20px', overflow: 'auto' }}>
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;

