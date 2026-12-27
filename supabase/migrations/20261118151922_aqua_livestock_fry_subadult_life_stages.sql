-- Aqua: expand existing owner-protected livestock life-stage enum only.
-- Compatible with old unknown/juvenile/adult data, no table rewrite.
-- Do not deploy without explicit permission; never drop live enum labels.
-- Commit these ADD VALUE operations before writing new stage values.
alter type public.aquarium_life_stage add value if not exists 'fry' after 'unknown';
alter type public.aquarium_life_stage add value if not exists 'subadult' after 'juvenile';
