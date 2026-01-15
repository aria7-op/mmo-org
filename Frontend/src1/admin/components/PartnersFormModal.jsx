import React, { useEffect, useState } from 'react';
import GmailStyleModal from './GmailStyleModal';
import PartnerFormContent from './forms/PartnerFormContent';
import { draftManager } from '../../utils/draftManager';

const PartnersFormModal = ({
  isOpen,
  onClose,
  partnerData,
  isEdit = false,
  onSave,
  minimized = false,
  modalId: controlledModalId,
  onMinimize,
  onRestore,
}) => {
  const [draftData, setDraftData] = useState({});
  const [currentData, setCurrentData] = useState(null);
  const [modalId] = useState(() => controlledModalId || `partner-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    if (isEdit && partnerData) setCurrentData(partnerData);
    else setCurrentData(null);
  }, [isEdit, partnerData, isOpen]);

  const handleSaveDraft = (data) => {
    draftManager.saveDraft(modalId, data, isEdit);
  };

  const handleSend = async (data, file) => {
    try {
      const payload = data || {};
      const fileToSend = file || payload.logoFile || null;
      await onSave(payload, fileToSend);
      draftManager.deleteDraft(modalId);
      onClose();
    } catch (error) {
      console.error('Error saving Partner:', error);
    }
  };

  const handleDraftChange = (data) => setDraftData(data);

  // Prefer provided partnerData (e.g., when opening a saved draft) and fall back to current draftData
  const initialData = partnerData || currentData || draftData;

  return (
    <GmailStyleModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Partner' : 'Add Partner'}
      onSaveDraft={handleSaveDraft}
      onSend={handleSend}
      isEdit={isEdit}
      initialDraft={initialData}
      modalId={modalId}
      initialMinimized={minimized}
      onMinimize={onMinimize}
      onRestore={onRestore}
    >
      <PartnerFormContent
        formData={initialData}
        isEdit={isEdit}
        onSave={handleSend}
        onCancel={onClose}
        onDraftChange={handleDraftChange}
        draftData={draftData}
      />
    </GmailStyleModal>
  );
};

export default PartnersFormModal;
