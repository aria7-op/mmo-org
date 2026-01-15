import React, { useState, useEffect } from 'react';
import GmailStyleModal from './GmailStyleModal';
import ProgramFormContent from './forms/ProgramFormContent';
import { draftManager as baseDraftManager } from '../../utils/draftManager';

const ProgramFormModal = ({
  isOpen,
  onClose,
  programData,
  isEdit = false,
  onSave,
  minimized = false,
  modalId: controlledModalId,
  onMinimize,
  onRestore,
}) => {
  const [draftData, setDraftData] = useState({});
  const ns = 'programs';
  const dm = {
    saveDraft: (id, data, isEdit) => baseDraftManager.saveDraft(id, data, isEdit, ns),
    loadDraft: (id) => baseDraftManager.loadDraft(id, ns),
    deleteDraft: (id) => baseDraftManager.deleteDraft(id, ns),
    getAllDrafts: () => baseDraftManager.getAllDrafts(ns),
    getDraftSummary: baseDraftManager.getDraftSummary,
  };
  const [currentData, setCurrentData] = useState(null);
  const [modalId] = useState(() => controlledModalId || `program-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  // Load program data when editing
  useEffect(() => {
    if (isEdit && programData) {
      setCurrentData(programData);
    } else {
      setCurrentData(null);
    }
  }, [isEdit, programData, isOpen]);

  const handleSaveDraft = (data) => {
    dm.saveDraft(modalId, data, isEdit);
  };

  const handleSend = async (data) => {
    try {
      await onSave(data);
      // Clear draft after successful save
      dm.deleteDraft(modalId);
      onClose();
    } catch (error) {
      console.error('Error saving program:', error);
    }
  };

  const handleDraftChange = (data) => {
    setDraftData(data);
  };

  return (
    <GmailStyleModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Program' : 'Create Program'}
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
      <ProgramFormContent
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

export default ProgramFormModal;
