/**
 * Admin Login Page
 * Login page for admin authentication
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { showErrorToast } from '../../utils/errorHandler';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { sanitizeTextInput } from '../../utils/inputSanitizer';

const AdminLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [authLoading, setAuthLoading] = useState(true);
    const { login, isAuthenticated, loading: authHookLoading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/admin';

    useEffect(() => {
        // Wait for auth check to complete
        if (authHookLoading) {
            setAuthLoading(true);
        } else {
            setAuthLoading(false);
            // Redirect if already authenticated
            if (isAuthenticated) {
                navigate(from, { replace: true });
            }
        }
    }, [isAuthenticated, authHookLoading, navigate, from]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!username || !password) {
            showErrorToast('Please enter username and password');
            return;
        }

        setLoading(true);
        try {
            await login(username, password);
            navigate(from, { replace: true });
        } catch (error) {
            showErrorToast(error.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    // Show loading while checking auth
    if (authLoading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f7fa' }}>
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <div className="admin-login-page" style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #0f68bb 0%, #0d5ba0 50%, #f5b51e 100%)',
            padding: '20px',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Background decorative elements */}
            <div style={{
                position: 'absolute',
                top: '-50%',
                right: '-50%',
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)',
                pointerEvents: 'none',
            }}></div>
            <div style={{
                position: 'absolute',
                bottom: '-50%',
                left: '-50%',
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle, rgba(245,181,30,0.2) 0%, transparent 70%)',
                pointerEvents: 'none',
            }}></div>

            <div className="login-container" style={{
                backgroundColor: '#fff',
                padding: '50px 40px',
                borderRadius: '16px',
                boxShadow: '0 20px 60px rgba(15, 104, 187, 0.4)',
                width: '100%',
                maxWidth: '420px',
                position: 'relative',
                zIndex: 1,
            }}>
                {/* Logo/Icon Header */}
                <div className="login-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        margin: '0 auto 20px',
                        background: 'linear-gradient(135deg, #0f68bb 0%, #0d5ba0 100%)',
                        borderRadius: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 10px 30px rgba(15, 104, 187, 0.4)',
                        position: 'relative',
                    }}>
                        <i className="fas fa-shield-alt" style={{ fontSize: '36px', color: '#fff', zIndex: 1 }}></i>
                        <div style={{
                            position: 'absolute',
                            top: '-5px',
                            right: '-5px',
                            width: '30px',
                            height: '30px',
                            backgroundColor: '#f5b51e',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 10px rgba(245, 181, 30, 0.5)',
                        }}>
                            <i className="fas fa-check" style={{ fontSize: '14px', color: '#fff' }}></i>
                        </div>
                    </div>
                    <h1 style={{ 
                        color: '#2c3e50', 
                        marginBottom: '8px',
                        fontSize: '28px',
                        fontWeight: '700',
                        letterSpacing: '-0.5px',
                    }}>
                        MMO Admin Panel
                    </h1>
                    <p style={{ 
                        color: '#7f8c8d', 
                        fontSize: '15px',
                        margin: 0,
                    }}>
                        Sign in to continue to your dashboard
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Username Field */}
                    <div className="form-group" style={{ marginBottom: '24px' }}>
                        <label htmlFor="username" style={{ 
                            display: 'block', 
                            marginBottom: '8px', 
                            color: '#2c3e50', 
                            fontWeight: '600',
                            fontSize: '14px',
                        }}>
                            <i className="fas fa-user" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
                            Username
                        </label>
                        <div style={{ position: 'relative' }}>
                            <div style={{
                                position: 'absolute',
                                left: '16px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: '#0f68bb',
                                fontSize: '16px',
                                pointerEvents: 'none',
                                zIndex: 2,
                            }}>
                                <i className="fas fa-user-circle"></i>
                            </div>
                            <input
                                type="text"
                                id="username"
                                value={username}
                                onChange={(e) => setUsername(sanitizeTextInput(e.target.value))}
                                required
                                disabled={loading}
                                placeholder="Enter your username"
                                style={{
                                    width: '100%',
                                    padding: '14px 16px 14px 48px',
                                    border: '2px solid #e5e7eb',
                                    borderRadius: '10px',
                                    fontSize: '15px',
                                    boxSizing: 'border-box',
                                    transition: 'all 0.3s ease',
                                    outline: 'none',
                                    backgroundColor: loading ? '#f9fafb' : '#fff',
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = '#0f68bb';
                                    e.target.style.boxShadow = '0 0 0 3px rgba(15, 104, 187, 0.1)';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = '#e5e7eb';
                                    e.target.style.boxShadow = 'none';
                                }}
                                autoComplete="username"
                            />
                        </div>
                    </div>

                    {/* Password Field */}
                    <div className="form-group" style={{ marginBottom: '30px' }}>
                        <label htmlFor="password" style={{ 
                            display: 'block', 
                            marginBottom: '8px', 
                            color: '#2c3e50', 
                            fontWeight: '600',
                            fontSize: '14px',
                        }}>
                            <i className="fas fa-lock" style={{ marginRight: '8px', color: '#0f68bb' }}></i>
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <div style={{
                                position: 'absolute',
                                left: '16px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: '#0f68bb',
                                fontSize: '16px',
                                pointerEvents: 'none',
                                zIndex: 2,
                            }}>
                                <i className="fas fa-key"></i>
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(sanitizeTextInput(e.target.value))}
                                required
                                disabled={loading}
                                placeholder="Enter your password"
                                style={{
                                    width: '100%',
                                    padding: '14px 48px 14px 48px',
                                    border: '2px solid #e5e7eb',
                                    borderRadius: '10px',
                                    fontSize: '15px',
                                    boxSizing: 'border-box',
                                    transition: 'all 0.3s ease',
                                    outline: 'none',
                                    backgroundColor: loading ? '#f9fafb' : '#fff',
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = '#0f68bb';
                                    e.target.style.boxShadow = '0 0 0 3px rgba(15, 104, 187, 0.1)';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = '#e5e7eb';
                                    e.target.style.boxShadow = 'none';
                                }}
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                disabled={loading}
                                style={{
                                    position: 'absolute',
                                    right: '16px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    color: '#9ca3af',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontSize: '16px',
                                    padding: '4px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    transition: 'color 0.2s',
                                }}
                                onMouseEnter={(e) => {
                                    if (!loading) e.target.style.color = '#0f68bb';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.color = '#9ca3af';
                                }}
                            >
                                <i className={showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'}></i>
                            </button>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '16px',
                            background: loading 
                                ? 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)' 
                                : 'linear-gradient(135deg, #0f68bb 0%, #0d5ba0 50%, #0f68bb 100%)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            transition: 'all 0.3s ease',
                            boxShadow: loading 
                                ? 'none' 
                                : '0 10px 25px rgba(15, 104, 187, 0.4)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            marginBottom: '20px',
                            position: 'relative',
                            overflow: 'hidden',
                        }}
                        onMouseEnter={(e) => {
                            if (!loading) {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 15px 35px rgba(15, 104, 187, 0.5)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!loading) {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 10px 25px rgba(15, 104, 187, 0.4)';
                            }
                        }}
                    >
                        {loading ? (
                            <>
                                <i className="fas fa-spinner fa-spin"></i>
                                <span>Logging in...</span>
                            </>
                        ) : (
                            <>
                                <i className="fas fa-sign-in-alt"></i>
                                <span>Sign In</span>
                            </>
                        )}
                    </button>
                </form>

                {/* Back to Website Link */}
                <div style={{ 
                    marginTop: '30px', 
                    textAlign: 'center',
                    paddingTop: '24px',
                    borderTop: '1px solid #e5e7eb',
                }}>
                    <button 
                        style={{ 
                            color: '#0f68bb',
                            textDecoration: 'none',
                            fontSize: '14px',
                            fontWeight: '500',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'all 0.2s',
                        }}
                        onClick={() => navigate('/')}
                        onMouseEnter={(e) => {
                            e.target.style.color = '#f5b51e';
                            e.target.style.transform = 'translateX(-3px)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.color = '#0f68bb';
                            e.target.style.transform = 'translateX(0)';
                        }}
                    >
                        <i className="fas fa-arrow-left"></i>
                        <span>Back to Website</span>
                    </button>
                </div>

                {/* Footer text */}
                <div style={{
                    marginTop: '24px',
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#9ca3af',
                }}>
                    <i className="fas fa-shield-check" style={{ marginRight: '6px', color: '#10b981' }}></i>
                    Secure Admin Access
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
