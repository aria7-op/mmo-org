import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import { submitComplaintFeedback } from '../services/complaints.service';
import { toast } from 'react-toastify';

const ComplaintsFeedback = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        type: 'feedback',
        subject: '',
        message: '',
        website: '' // honeypot
    });

    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [lastSubmitAt, setLastSubmitAt] = useState(0);

    const emailRegex = useMemo(() => /^(?:[a-zA-Z0-9_'^&\-])+(?:\.(?:[a-zA-Z0-9_'^&\-])+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/i, []);

    const validate = (data) => {
        const e = {};
        const name = (data.name || '').trim();
        const email = (data.email || '').trim();
        const type = (data.type || '').trim();
        const subject = (data.subject || '').trim();
        const message = (data.message || '').trim();

        if (!name) e.name = t('complaintsPage.validation.nameRequired');
        else if (name.length < 2 || name.length > 100) e.name = t('complaintsPage.validation.nameLength');

        if (!email) e.email = t('complaintsPage.validation.emailRequired');
        else if (!emailRegex.test(email)) e.email = t('complaintsPage.validation.emailInvalid');

        if (!type) e.type = t('complaintsPage.validation.typeRequired');

        if (!subject) e.subject = t('complaintsPage.validation.subjectRequired');
        else if (subject.length < 5) e.subject = t('complaintsPage.validation.subjectMin');
        else if (subject.length > 150) e.subject = t('complaintsPage.validation.subjectMax');

        if (!message) e.message = t('complaintsPage.validation.messageRequired');
        else if (message.length < 20) e.message = t('complaintsPage.validation.messageMin');
        else if (message.length > 2000) e.message = t('complaintsPage.validation.messageMax');

        return e;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // live clear error when user edits
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const sanitize = (s = '') => s.replace(/<[^>]*>/g, '');

    const handleBlur = (e) => {
        const { name, value } = e.target;
        // Trim and sanitize on blur to avoid leading/trailing spaces and HTML
        const trimmed = sanitize(value.trim());
        if (trimmed !== value) {
            setFormData((prev) => ({ ...prev, [name]: trimmed }));
        }
        const fieldErrors = validate({ ...formData, [name]: trimmed });
        if (fieldErrors[name]) {
            setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] }));
        } else if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Anti-bot: honeypot
        if (formData.website) {
            toast.error(t('complaintsPage.validation.honeypotDetected'));
            return;
        }
        // Cooldown: 10s
        const now = Date.now();
        if (now - lastSubmitAt < 10000) {
            toast.error(t('complaintsPage.validation.tooFast'));
            return;
        }

        const v = validate(formData);
        setErrors(v);
        if (Object.keys(v).length > 0) {
            // focus first error field
            const first = ['name','email','type','subject','message'].find((k) => v[k]);
            if (first) {
                const el = document.getElementById(first);
                if (el) el.focus();
            }
            return;
        }

        setSubmitting(true);
        try {
            // Sanitize data before sending
            const payload = {
                name: sanitize(formData.name.trim()),
                email: formData.email.trim(),
                type: formData.type.trim(),
                subject: sanitize(formData.subject.trim()),
                message: sanitize(formData.message.trim()),
            };
            
            // Send form data to backend API
            await submitComplaintFeedback(payload);
            
            setLastSubmitAt(now);
            setFormData({
                name: '',
                email: '',
                type: 'feedback',
                subject: '',
                message: '',
                website: ''
            });
            e.target.reset();
        } catch (err) {
            // Error is already handled by the service with toast notifications
            console.error('Submission error:', err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <SEOHead page="homepage" customMeta={{
                title: t('complaintsPage.metaTitle'),
                description: t('complaintsPage.metaDescription')
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle={t('complaintsPage.title')} breadcrumb={t('complaintsPage.breadcrumb')} pageName="/complaints-feedback" />
            <div className={`complaints-page-sec pt-120 pb-100 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="container">
                    <div className="row">
                        <div className="col-lg-8 mx-auto">
                            <div className="complaints-content">
                                <h1>{t('complaintsPage.heading')}</h1>
                                <p className="lead">
                                    {t('complaintsPage.intro')}
                                </p>

                                <form onSubmit={handleSubmit} className="mt-4">
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label htmlFor="name" className="form-label">{t('complaintsPage.form.name')} *</label>
                                            <input 
                                                type="text" 
                                                id="name"
                                                name="name" 
                                                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                                required
                                                minLength={2}
                                                maxLength={100}
                                                value={formData.name}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                autoComplete="name"
                                                aria-invalid={!!errors.name}
                                                aria-describedby={errors.name ? 'name-error' : undefined}
                                                placeholder={t('complaintsPage.form.namePlaceholder')}
                                            />
                                            {errors.name && <div id="name-error" className="invalid-feedback">{errors.name}</div>}
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label htmlFor="email" className="form-label">{t('complaintsPage.form.email')} *</label>
                                            <input 
                                                type="email" 
                                                id="email"
                                                name="email" 
                                                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                                required
                                                maxLength={254}
                                                inputMode="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                autoComplete="email"
                                                aria-invalid={!!errors.email}
                                                aria-describedby={errors.email ? 'email-error' : undefined}
                                                placeholder={t('complaintsPage.form.emailPlaceholder')}
                                                pattern="^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"
                                                title={t('complaintsPage.validation.emailInvalid')}
                                                spellCheck={false}
                                            />
                                            {errors.email && <div id="email-error" className="invalid-feedback">{errors.email}</div>}
                                        </div>

                                        <div className="col-md-12 mb-3">
                                            <label htmlFor="type" className="form-label">{t('complaintsPage.form.type')} *</label>
                                            <select 
                                                id="type"
                                                name="type" 
                                                className={`form-control ${errors.type ? 'is-invalid' : ''}`}
                                                required
                                                value={formData.type}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                aria-invalid={!!errors.type}
                                                aria-describedby={errors.type ? 'type-error' : undefined}
                                            >
                                                <option value="feedback">{t('complaintsPage.form.typeOptions.feedback')}</option>
                                                <option value="complaint">{t('complaintsPage.form.typeOptions.complaint')}</option>
                                                <option value="suggestion">{t('complaintsPage.form.typeOptions.suggestion')}</option>
                                                <option value="other">{t('complaintsPage.form.typeOptions.other')}</option>
                                            </select>
                                            {errors.type && <div className="invalid-feedback d-block">{errors.type}</div>}
                                        </div>

                                        <div className="col-md-12 mb-3">
                                            <label htmlFor="subject" className="form-label">{t('complaintsPage.form.subject')} *</label>
                                            <input 
                                                type="text" 
                                                id="subject"
                                                name="subject" 
                                                className={`form-control ${errors.subject ? 'is-invalid' : ''}`}
                                                required
                                                minLength={5}
                                                maxLength={150}
                                                value={formData.subject}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                aria-invalid={!!errors.subject}
                                                aria-describedby={errors.subject ? 'subject-error' : undefined}
                                                placeholder={t('complaintsPage.form.subjectPlaceholder')}
                                            />
                                            {errors.subject && <div id="subject-error" className="invalid-feedback">{errors.subject}</div>}
                                        </div>

                                        <div className="col-md-12 mb-3">
                                            <label htmlFor="message" className="form-label">{t('complaintsPage.form.message')} *</label>
                                            <textarea 
                                                id="message"
                                                name="message" 
                                                className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                                                rows="6"
                                                required
                                                minLength={20}
                                                maxLength={2000}
                                                value={formData.message}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                aria-invalid={!!errors.message}
                                                aria-describedby={errors.message ? 'message-error' : undefined}
                                                placeholder={t('complaintsPage.form.messagePlaceholder')}
                                                spellCheck
                                            ></textarea>
                                            {errors.message && <div id="message-error" className="invalid-feedback">{errors.message}</div>}
                                        </div>

                                        <div className="col-md-12">
                                            <button type="submit" className="btn btn-primary" disabled={submitting}>
                                                {t('complaintsPage.form.submit')}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Honeypot anti-bot field */}
                                    <div style={{ position: 'absolute', left: '-10000px', top: 'auto', width: '1px', height: '1px', overflow: 'hidden' }} aria-hidden="true">
                                        <label htmlFor="website">Do not fill this field</label>
                                        <input
                                          type="text"
                                          id="website"
                                          name="website"
                                          tabIndex={-1}
                                          autoComplete="off"
                                          value={formData.website}
                                          onChange={handleChange}
                                        />
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default ComplaintsFeedback;




