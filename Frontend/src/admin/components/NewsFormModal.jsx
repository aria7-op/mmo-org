import React, { useState, useEffect } from 'react';
import GmailStyleModal from './GmailStyleModal';
import NewsFormContent from './forms/NewsFormContent';
import { draftManager as baseDraftManager } from '../../utils/draftManager';

const NewsFormModal = ({ 
    isOpen, 
    onClose, 
    newsData, 
    isEdit = false, 
    onSave,
    minimized = false,
    modalId: controlledModalId,
    onMinimize,
    onRestore
}) => {
    
    const [draftData, setDraftData] = useState({});
    const ns = 'news';
    const dm = {
        saveDraft: (id, data, isEdit) => baseDraftManager.saveDraft(id, data, isEdit, ns),
        loadDraft: (id) => baseDraftManager.loadDraft(id, ns),
        deleteDraft: (id) => baseDraftManager.deleteDraft(id, ns),
        getAllDrafts: () => baseDraftManager.getAllDrafts(ns),
        getDraftSummary: baseDraftManager.getDraftSummary,
    };
    const [currentNewsData, setCurrentNewsData] = useState(null);
    const [modalId] = useState(() => controlledModalId || `news-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

    // Load news data when editing
    useEffect(() => {
        if (isEdit && newsData) {
            setCurrentNewsData(newsData);
        } else {
            setCurrentNewsData(null);
        }
    }, [isEdit, newsData, isOpen]);

    const handleSaveDraft = (data) => {
        // Save to localStorage using draft manager
        dm.saveDraft(modalId, data, isEdit);
    };

    const handleSend = async (data) => {
        try {
            await onSave(data);
            // Clear draft after successful save
            dm.deleteDraft(modalId);
            onClose();
        } catch (error) {
            console.error('Error saving news:', error);
        }
    };

    const handleDraftChange = (data) => {
        setDraftData(data);
    };

    // Prefer provided newsData (e.g., when opening a saved draft) and fall back to current draftData
    const initialData = newsData || currentNewsData || draftData;

    return (
        <GmailStyleModal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Edit News' : 'Create News'}
            onSaveDraft={handleSaveDraft}
            onSend={handleSend}
            isEdit={isEdit}
            initialDraft={initialData}
            modalId={modalId}
            initialMinimized={minimized}
            draftManager={dm}
            onMinimize={onMinimize}
            onRestore={onRestore}
        >
            <NewsFormContent
                formData={initialData}
                isEdit={isEdit}
                onSave={onSave}
                onCancel={onClose}
                onDraftChange={handleDraftChange}
                draftData={draftData}
            />
        </GmailStyleModal>
    );
};

export default NewsFormModal;
