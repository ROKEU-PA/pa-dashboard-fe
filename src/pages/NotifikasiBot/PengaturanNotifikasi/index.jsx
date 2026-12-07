// PengaturanNotifikasi/index.jsx
import React, { useCallback, useMemo, useState } from "react";
import { Settings, X } from "lucide-react";
import WhatsAppGroup from "./components/WhatsAppGroup";
import WhatsAppGroupForm from "./components/WhatsAppGroupForm";
import NotificationEvent from "./components/NotificationEvent";
import NotificationTemplateForm from "./components/NotificationTemplateForm";
import WhatsAppMessagePreview from "./components/WhatsAppMessagePreview";
import WhatsAppGateway from "./components/WhatsAppGateway";
import useNotificationSettings from "./hooks/useNotificationSettings";
import useWhatsAppGateway from "./hooks/useWhatsAppGateway";
import { getTemplate, renderTemplate } from "./utils/notificationTemplate";
const getGroupId = (group) => group?._id ?? group?.id ?? null;

export default function PengaturanNotifikasi() {
  const settings = useNotificationSettings();
  const gateway = useWhatsAppGateway();
  const [formOpen, setFormOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [previewEvent, setPreviewEvent] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);

  // ==========================================
  // FORM GRUP
  // ==========================================
  const openAddForm = () => {
    setEditingGroup(null);
    setFormOpen(true);
  };

  const openEditForm = (group) => {
    setEditingGroup(group);
    setFormOpen(true);
  };

  const closeForm = useCallback(() => {
    setFormOpen(false);
    setEditingGroup(null);
  }, []);

  const handleSubmitGroup = async (payload) => {
    try {
      if (editingGroup) {
        await settings.updateGroup(getGroupId(editingGroup), payload);
      } else {
        await settings.addGroup(payload);
      }

      closeForm();
    } catch (err) {
      settings.clearError();
      throw err;
    }
  };

  // ==========================================
  // TEMPLATE PESAN
  // ==========================================
  const closeTemplateForm = useCallback(() => setEditingEvent(null), []);
  const handleSubmitTemplate = async (event, template) => {
    try {
      await settings.updateEventTemplate(event, template);
    } catch (err) {
      settings.clearError();
      throw err;
    }
  };

  // ==========================================
  // PREVIEW PESAN
  // ==========================================
  const closePreview = useCallback(() => setPreviewEvent(null), []);
  const previewMessage = useMemo(
    () => (previewEvent ? renderTemplate(getTemplate(previewEvent)) : ""),
    [previewEvent]
  );
  const previewGroupName = settings.activeGroups?.[0]?.group_name || "";

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="flex w-full flex-col gap-6">
      {/* HEADER */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
          <Settings size={18} />
        </div>

        <div>
          <h1 className="text-base font-bold text-slate-800 dark:text-white">
            Pengaturan Notifikasi
          </h1>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Atur grup tujuan dan jenis notifikasi untuk pengiriman pesan
            bot ke WhatsApp.
          </p>
        </div>
      </div>

      {/* ERROR DARI HOOK */}
      {settings.error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
        >
          <p>{settings.error}</p>

          <button
            type="button"
            onClick={settings.clearError}
            aria-label="Tutup pesan error"
            className="shrink-0 text-red-400 transition hover:text-red-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* TABEL 1: GRUP WHATSAPP */}
      <WhatsAppGroup
        groups={settings.groups}
        loading={settings.loading}
        onAdd={openAddForm}
        onEdit={openEditForm}
        onDelete={settings.deleteGroup}
        onToggle={settings.toggleGroupStatus}
      />

      {/* TABEL 2: JENIS EVENT + TEMPLATE PESAN */}
      <NotificationEvent
        events={settings.events}
        loading={settings.loading}
        onToggle={settings.toggleEventStatus}
        onPreview={setPreviewEvent}
        onEdit={setEditingEvent}
      />

      {/* TABEL 3: GATEWAY WHATSAPP */}
      <WhatsAppGateway
        groups={gateway.groups}
        loading={gateway.loading}
        error={gateway.error}
        onRefresh={gateway.refresh}
        onLogout={gateway.logout}
      />

      {/* MODAL FORM GRUP */}
      <WhatsAppGroupForm
        open={formOpen}
        onClose={closeForm}
        onSubmit={handleSubmitGroup}
        initialData={editingGroup}
        waGroups={gateway.groups}
        waGroupsLoading={gateway.loading}
      />

      {/* MODAL EDIT TEMPLATE PESAN */}
      <NotificationTemplateForm
        event={editingEvent}
        onClose={closeTemplateForm}
        onSubmit={handleSubmitTemplate}
      />

      {/* MODAL PREVIEW PESAN */}
      <WhatsAppMessagePreview
        event={previewEvent}
        messageBody={previewMessage}
        groupName={previewGroupName}
        isSample
        onClose={closePreview}
      />
    </div>
  );
}