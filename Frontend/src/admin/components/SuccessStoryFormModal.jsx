import React, { useState, useEffect } from 'react';
import GmailStyleModal from './GmailStyleModal';
import SuccessStoryFormContent from './forms/SuccessStoryFormContent';
import { draftManager as baseDraftManager } from '../../utils/draftManager';

const SuccessStoryFormModal = ({
  isOpen,
  onClose,
  successStoryData,
  isEdit = false,
  onSave,
  minimized = false,
  modalId: controlledModalId,
  onMinimize,
  onRestore,
}) => {
  const [draftData, setDraftData] = useState({});
  const ns = 'successStories';
  const dm = {
    saveDraft: (id, data, isEdit) => baseDraftManager.saveDraft(id, data, isEdit, ns),
    loadDraft: (id) => baseDraftManager.loadDraft(id, ns),
    deleteDraft: (id) => baseDraftManager.deleteDraft(id, ns),
    getAllDrafts: () => baseDraftManager.getAllDrafts(ns),
    getDraftSummary: baseDraftManager.getDraftSummary,
  };
  const [currentData, setCurrentData] = useState(null);
  const [modalId] = useState(() => controlledModalId || `success-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    if (isEdit && successStoryData) setCurrentData(successStoryData);
    else setCurrentData(null);
  }, [isEdit, successStoryData, isOpen]);

  const handleSaveDraft = (data) => dm.saveDraft(modalId, data, isEdit);

  const handleSend = async (data) => {
    try {
      await onSave(data);
      dm.deleteDraft(modalId);
      onClose();
    } catch (error) {
      console.error('Error saving success story:', error);
    }
  };

  const handleDraftChange = (data) => setDraftData(data);

  return (
    <GmailStyleModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Success Story' : 'Create Success Story'}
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
      <SuccessStoryFormContent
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

export default SuccessStoryFormModal;
