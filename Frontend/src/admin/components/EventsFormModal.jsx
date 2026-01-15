import React, { useState, useEffect } from 'react';
import GmailStyleModal from './GmailStyleModal';
import EventFormContent from './forms/EventFormContent';
import { draftManager } from '../../utils/draftManager';

const EventsFormModal = ({ 
  isOpen,
  onClose,
  eventData,
  isEdit = false,
  onSave,
  minimized = false,
  modalId: controlledModalId,
  onMinimize,
  onRestore
}) => {
  const [draftData, setDraftData] = useState({});
  const [currentEventData, setCurrentEventData] = useState(null);
  const [modalId] = useState(() => controlledModalId || `event-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    if (isEdit && eventData) setCurrentEventData(eventData);
    else setCurrentEventData(null);
  }, [isEdit, eventData, isOpen]);

  const handleSaveDraft = (data) => {
    draftManager.saveDraft(modalId, data, isEdit);
  };

  const handleSend = async (data) => {
    try {
      await onSave(data);
      draftManager.deleteDraft(modalId);
      onClose();
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };

  const handleDraftChange = (data) => setDraftData(data);

  // Prefer provided eventData (e.g., when opening a saved draft) and fall back to current draftData
  const initialData = eventData || currentEventData || draftData;

  return (
    <GmailStyleModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Event' : 'Create Event'}
      onSaveDraft={handleSaveDraft}
      onSend={handleSend}
      isEdit={isEdit}
      initialDraft={initialData}
      modalId={modalId}
      initialMinimized={minimized}
      onMinimize={onMinimize}
      onRestore={onRestore}
    >
      <EventFormContent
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

export default EventsFormModal;
