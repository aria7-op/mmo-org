import React, { useState, useEffect } from 'react';
import GmailStyleModal from './GmailStyleModal';
import CaseStudyFormContent from './forms/CaseStudyFormContent';
import { draftManager as baseDraftManager } from '../../utils/draftManager';

const CaseStudyFormModal = ({
  isOpen,
  onClose,
  caseStudyData,
  isEdit = false,
  onSave,
  minimized = false,
  modalId: controlledModalId,
  onMinimize,
  onRestore,
  title,
}) => {
  const [draftData, setDraftData] = useState({});
  const ns = 'caseStudies';
  const dm = {
    saveDraft: (id, data, isEdit) => baseDraftManager.saveDraft(id, data, isEdit, ns),
    loadDraft: (id) => baseDraftManager.loadDraft(id, ns),
    deleteDraft: (id) => baseDraftManager.deleteDraft(id, ns),
    getAllDrafts: () => baseDraftManager.getAllDrafts(ns),
    getDraftSummary: baseDraftManager.getDraftSummary,
  };
  const [currentData, setCurrentData] = useState(null);
  const [modalId] = useState(() => controlledModalId || `case-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    if (isEdit && caseStudyData) setCurrentData(caseStudyData);
    else setCurrentData(null);
  }, [isEdit, caseStudyData, isOpen]);

  const handleSaveDraft = (data) => dm.saveDraft(modalId, data, isEdit);

  const handleSend = async (data) => {
    try {
      await onSave(data);
      dm.deleteDraft(modalId);
      onClose();
    } catch (error) {
      console.error('Error saving case study:', error);
    }
  };

  const handleDraftChange = (data) => setDraftData(data);

  // Prefer provided caseStudyData (e.g., when opening a saved draft) and fall back to current draftData
  const initialData = caseStudyData || currentData || draftData;

  return (
    <GmailStyleModal
      isOpen={isOpen}
      onClose={onClose}
      title={title || (isEdit ? 'Edit Case Study' : 'Create Case Study')}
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
      <CaseStudyFormContent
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

export default CaseStudyFormModal;
