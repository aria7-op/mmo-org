import React, { useState, useEffect } from 'react';
import GmailStyleModal from './GmailStyleModal';
import FocusAreaFormContent from './forms/FocusAreaFormContent';
import { draftManager as baseDraftManager } from '../../utils/draftManager';

const FocusAreaFormModal = ({
  isOpen,
  onClose,
  focusAreaData,
  isEdit = false,
  onSave,
  minimized = false,
  modalId: controlledModalId,
  onMinimize,
  onRestore,
}) => {
  const [draftData, setDraftData] = useState({});
  const ns = 'focusAreas';
  const dm = {
    saveDraft: (id, data, isEdit) => baseDraftManager.saveDraft(id, data, isEdit, ns),
    loadDraft: (id) => baseDraftManager.loadDraft(id, ns),
    deleteDraft: (id) => baseDraftManager.deleteDraft(id, ns),
    getAllDrafts: () => baseDraftManager.getAllDrafts(ns),
    getDraftSummary: baseDraftManager.getDraftSummary,
  };
  const [currentData, setCurrentData] = useState(null);
  const [modalId] = useState(() => controlledModalId || `focusarea-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    if (isEdit && focusAreaData) setCurrentData(focusAreaData);
    else setCurrentData(null);
  }, [isEdit, focusAreaData, isOpen]);

  const handleSaveDraft = (data) => {
    dm.saveDraft(modalId, data, isEdit);
  };

  const handleSend = async (data) => {
    try {
      await onSave(data);
      dm.deleteDraft(modalId);
      onClose();
    } catch (error) {
      console.error('Error saving focus area:', error);
    }
  };

  const handleDraftChange = (data) => setDraftData(data);

  return (
    <GmailStyleModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Focus Area' : 'Create Focus Area'}
      onSaveDraft={handleSaveDraft}
      onSend={handleSend}
      isEdit={isEdit}
      initialDraft={currentData || draftData}
      modalId={modalId}
      initialMinimized={minimized}
      draftManager={dm}
      onMinimize={onMinimize}
      onRestore={onRestore}
    >
      <FocusAreaFormContent
        formData={currentData}
        isEdit={isEdit}
        onSave={onSave}
        onCancel={onClose}
        onDraftChange={handleDraftChange}
        draftData={draftData}
      />
    </GmailStyleModal>
  );
};

export default FocusAreaFormModal;
