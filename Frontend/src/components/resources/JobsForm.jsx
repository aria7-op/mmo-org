import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

const JobsForm = () => {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        position: '',
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        coverLetter: '',
        resume: null
    });

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'resume') {
            setFormData({ ...formData, resume: files[0] });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Here you would typically send the form data to your backend
        toast.success('Application submitted successfully! We will contact you soon.');
        // Reset form
        setFormData({
            position: '',
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            coverLetter: '',
            resume: null
        });
        e.target.reset();
    };

    return (
        <div className="jobs-page-sec pt-120 pb-100">
            <div className="container">
                <div className="row">
                    <div className="col-lg-8 mx-auto">
                        <div className="jobs-form-wrapper">
                            <h1>Apply for NGO Jobs in Afghanistan</h1>
                            <p className="mb-4">
                                Mission Mind Organization is always looking for dedicated professionals to join our team. 
                                Please fill out the form below to apply for current job openings.
                            </p>

                            <form onSubmit={handleSubmit} className="jobs-application-form">
                                <div className="row">
                                    <div className="col-md-12 mb-3">
                                        <label htmlFor="position" className="form-label">Position Applying For *</label>
                                        <select 
                                            id="position"
                                            name="position" 
                                            className="form-control" 
                                            required
                                            value={formData.position}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Position</option>
                                            <option value="program-manager">Program Manager</option>
                                            <option value="education-coordinator">Education Coordinator</option>
                                            <option value="wash-specialist">WASH Specialist</option>
                                            <option value="monitoring-evaluation">Monitoring & Evaluation Officer</option>
                                            <option value="finance-officer">Finance Officer</option>
                                            <option value="admin-officer">Administrative Officer</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>

                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="firstName" className="form-label">First Name *</label>
                                        <input 
                                            type="text" 
                                            id="firstName"
                                            name="firstName" 
                                            className="form-control" 
                                            required
                                            value={formData.firstName}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="lastName" className="form-label">Last Name *</label>
                                        <input 
                                            type="text" 
                                            id="lastName"
                                            name="lastName" 
                                            className="form-control" 
                                            required
                                            value={formData.lastName}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="email" className="form-label">Email Address *</label>
                                        <input 
                                            type="email" 
                                            id="email"
                                            name="email" 
                                            className="form-control" 
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="phone" className="form-label">Phone Number *</label>
                                        <input 
                                            type="tel" 
                                            id="phone"
                                            name="phone" 
                                            className="form-control" 
                                            required
                                            value={formData.phone}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-12 mb-3">
                                        <label htmlFor="resume" className="form-label">Upload Resume/CV (PDF, DOC, DOCX) *</label>
                                        <input 
                                            type="file" 
                                            id="resume"
                                            name="resume" 
                                            className="form-control" 
                                            accept=".pdf,.doc,.docx"
                                            required
                                            onChange={handleChange}
                                        />
                                        <small className="form-text text-muted">
                                            Maximum file size: 5MB. Accepted formats: PDF, DOC, DOCX
                                        </small>
                                    </div>

                                    <div className="col-md-12 mb-3">
                                        <label htmlFor="coverLetter" className="form-label">Cover Letter *</label>
                                        <textarea 
                                            id="coverLetter"
                                            name="coverLetter" 
                                            className="form-control" 
                                            rows="6"
                                            required
                                            value={formData.coverLetter}
                                            onChange={handleChange}
                                            placeholder="Please write your cover letter here..."
                                        ></textarea>
                                    </div>

                                    <div className="col-md-12">
                                        <button type="submit" className="btn btn-primary btn-lg">
                                            Submit Application
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobsForm;



