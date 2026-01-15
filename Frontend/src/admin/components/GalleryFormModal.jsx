import React, { useEffect, useState } from 'react';
import GmailStyleModal from './GmailStyleModal';
import GalleryFormContent from './forms/GalleryFormContent';
import { draftManager as baseDraftManager } from '../../utils/draftManager';

const GalleryFormModal = ({
  isOpen,
  onClose,
  galleryData,
  isEdit = false,
  onSave,
  minimized = false,
  modalId: controlledModalId,
  onMinimize,
  onRestore,
}) => {
  const [draftData, setDraftData] = useState({});
  const [currentData, setCurrentData] = useState(null);
  const [modalId] = useState(() => controlledModalId || `gallery-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const ns = 'gallery';
  const dm = {
    saveDraft: (id, data, isEdit) => baseDraftManager.saveDraft(id, data, isEdit, ns),
    loadDraft: (id) => baseDraftManager.loadDraft(id, ns),
    deleteDraft: (id) => baseDraftManager.deleteDraft(id, ns),
    getAllDrafts: () => baseDraftManager.getAllDrafts(ns),
    getDraftSummary: baseDraftManager.getDraftSummary,
  };

  useEffect(() => {
    if (isEdit && galleryData) setCurrentData(galleryData);
    else setCurrentData(null);
  }, [isEdit, galleryData, isOpen]);

  const handleSaveDraft = (data) => {
    dm.saveDraft(modalId, data, isEdit);
  };

  const handleSend = async (data, file) => {
    try {
      const payload = data || {};
      const fileToSend = file || payload.image || null;
      await onSave(payload, fileToSend);
      dm.deleteDraft(modalId);
      onClose();
    } catch (error) {
      console.error('Error saving Gallery Item:', error);
    }
  };

  const handleDraftChange = (data) => setDraftData(data);

  return (
    <GmailStyleModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Gallery Item' : 'Create Gallery Item'}
      onSaveDraft={handleSaveDraft}
      onSend={handleSend}
      isEdit={isEdit}
      initialDraft={currentData || draftData}
      modalId={modalId}
      initialMinimized={minimized}
      onMinimize={onMinimize}
      onRestore={onRestore}
      draftManager={dm}
    >
      <GalleryFormContent
        formData={currentData}
        isEdit={isEdit}
        onSave={handleSend}
        onCancel={onClose}
        onDraftChange={handleDraftChange}
        draftData={draftData}
      />
    </GmailStyleModal>
  );
};

export default GalleryFormModal;
