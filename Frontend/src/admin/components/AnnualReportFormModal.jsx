import React, { useState, useEffect } from 'react';
import GmailStyleModal from './GmailStyleModal';
import AnnualReportFormContent from './forms/AnnualReportFormContent';
import { draftManager as baseDraftManager } from '../../utils/draftManager';

const AnnualReportFormModal = ({
  isOpen,
  onClose,
  annualReportData,
  isEdit = false,
  onSave,
  minimized = false,
  modalId: controlledModalId,
  onMinimize,
  onRestore,
  title,
}) => {
  const [draftData, setDraftData] = useState({});
  const ns = 'annualReports';
  const dm = {
    saveDraft: (id, data, isEdit) => baseDraftManager.saveDraft(id, data, isEdit, ns),
    loadDraft: (id) => baseDraftManager.loadDraft(id, ns),
    deleteDraft: (id) => baseDraftManager.deleteDraft(id, ns),
    getAllDrafts: () => baseDraftManager.getAllDrafts(ns),
    getDraftSummary: baseDraftManager.getDraftSummary,
  };
  const [currentData, setCurrentData] = useState(null);
  const [modalId] = useState(() => controlledModalId || `annual-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    if (isEdit && annualReportData) setCurrentData(annualReportData);
    else setCurrentData(null);
  }, [isEdit, annualReportData, isOpen]);

  const handleSaveDraft = (data) => dm.saveDraft(modalId, data, isEdit);

  const handleSend = async (data) => {
    try {
      await onSave(data);
      dm.deleteDraft(modalId);
      onClose();
    } catch (error) {
      console.error('Error saving annual report:', error);
    }
  };

  const handleDraftChange = (data) => setDraftData(data);

  return (
    <GmailStyleModal
      isOpen={isOpen}
      onClose={onClose}
      title={title || (isEdit ? 'Edit Annual Report' : 'Create Annual Report')}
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
      <AnnualReportFormContent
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

export default AnnualReportFormModal;
