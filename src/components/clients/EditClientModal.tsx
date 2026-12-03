import { useState, type SubmitEvent } from 'react';
import Modal from '../ui/Modal';
import ContactChannelFields, { channelToColumns, type ChannelValue } from './ContactChannelFields';
import { supabase } from '../../lib/supabase/client';
import { showToast } from '../../lib/toast';
import { todayISO } from '../../lib/format';
import {
  CLIENT_STATUSES,
  type Client,
  type ClientStatus,
} from '../../lib/types';

interface Props {
  client: Client;
  onClose: () => void;
  onSaved: (updates: Partial<Client>) => void;
}

const inputClass =
  'w-full rounded-md border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[#006aff]';
const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]';

export default function EditClientModal({ client, onClose, onSaved }: Props) {
  const [clientName, setClientName] = useState(client.client_name);
  const [contactName, setContactName] = useState(client.contact_name ?? '');
  const [channel1, setChannel1] = useState<ChannelValue>({
    channel: client.contact_channel ?? 'WhatsApp',
    detail: client.contact_detail ?? '',
    message: client.contact_message ?? '',
    followup: client.contact_followup ?? undefined,
  });
  const [channel2, setChannel2] = useState<ChannelValue>({
    channel: client.contact_channel_2 ?? '',
    detail: client.contact_detail_2 ?? '',
    message: client.contact_message_2 ?? '',
    followup: client.contact_followup_2 ?? undefined,
  });
  const [city, setCity] = useState(client.city ?? '');
  const [hasWebsite, setHasWebsite] = useState(client.has_website);
  const [status, setStatus] = useState<ClientStatus>(client.status);
  const [date, setDate] = useState(client.date ?? '');
  const [niche, setNiche] = useState(client.niche ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(client.website_url ?? '');
  const [socialMedia, setSocialMedia] = useState(client.social_media ?? '');
  const [isHighPotential, setIsHighPotential] = useState(client.is_high_potential);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!clientName.trim()) return;
    setSaving(true);

    const updates = {
      client_name: clientName.trim(),
      contact_name: contactName.trim() || null,
      ...channelToColumns(channel1, channel2),
      city: city.trim() || null,
      has_website: hasWebsite,
      status,
      date: date || null,
      niche: niche.trim() || null,
      website_url: websiteUrl.trim() || null,
      social_media: socialMedia.trim() || null,
      is_high_potential: isHighPotential,
    };

    const { error } = await supabase.from('clients').update(updates).eq('id', client.id);

    setSaving(false);

    if (error) {
      showToast('No se pudieron guardar los cambios.', 'error');
      return;
    }

    showToast('Cliente actualizado correctamente.', 'success');
    onSaved(updates);
    onClose();
  }

  return (
    <Modal
      title="Editar cliente"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[var(--border-subtle)] px-3 py-1.5 text-sm transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="edit-client-form"
            disabled={saving || !clientName.trim()}
            className="rounded-md bg-[#006aff] px-3 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </>
      }
    >
      <form id="edit-client-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className={labelClass}>Nombre del cliente *</label>
          <input
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className={inputClass}
            placeholder="Ej. Clínica Dental Sonrisas"
          />
        </div>

        <div>
          <label className={labelClass}>Nombre del contacto</label>
          <input
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className={inputClass}
            placeholder="Ej. María Pérez"
          />
        </div>

        <ContactChannelFields title="Primer canal de contacto" value={channel1} onChange={setChannel1} />
        <ContactChannelFields
          title="Segundo canal de contacto"
          value={channel2}
          onChange={setChannel2}
          optional
        />

        <div className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] px-3 py-2.5">
          <div>
            <p className="text-sm font-medium">¿Tiene sitio web?</p>
            <p className="text-xs text-[var(--text-secondary)]">Define en qué vista aparece el cliente</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={hasWebsite}
            onClick={() => setHasWebsite((v) => !v)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
              hasWebsite ? 'bg-[#006aff]' : 'bg-gray-500/30'
            }`}
          >
            <span
              className={`absolute left-0 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                hasWebsite ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Estado</label>
            <select
              value={status}
              onChange={(e) => {
                const next = e.target.value as ClientStatus;
                setStatus(next);
                if (next !== client.status) setDate(todayISO());
              }}
              className={inputClass}
            >
              {CLIENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Fecha</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Ciudad</label>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ej. Bogotá"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Nicho</label>
          <input
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="Ej. Odontología, restaurantes…"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Página web</label>
          <input
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="Ej. https://cliente.com"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Redes sociales</label>
          <input
            value={socialMedia}
            onChange={(e) => setSocialMedia(e.target.value)}
            placeholder="Ej. @cliente en Instagram"
            className={inputClass}
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isHighPotential}
            onChange={(e) => setIsHighPotential(e.target.checked)}
            className="h-4 w-4 accent-[#006aff]"
          />
          Cliente potencial
        </label>
      </form>
    </Modal>
  );
}
