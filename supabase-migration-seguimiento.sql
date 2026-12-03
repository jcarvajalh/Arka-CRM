-- ============================================================
-- Arka CRM — Migración: seguimiento posterior al primer mensaje,
-- por cada canal de contacto.
-- Ejecutar en el SQL Editor de Supabase.
-- ============================================================

alter table clients add column if not exists contact_followup text;
alter table clients add column if not exists contact_followup_2 text;
