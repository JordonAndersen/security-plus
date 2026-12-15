-- Security+ Practice Lab — Study mode (spaced repetition) review log
-- Additive: creates one new table. Nothing existing is changed.
--
-- Card state (FSRS stability, difficulty, due date) syncs like other progress, as the
-- 'study-cards' key in user_state. This table is the append-only history of every Study
-- review. It records confidence, error tags and the scheduler's prediction, and it is what
-- "Tune my schedule" fits your personal parameters from.

create table if not exists public.study_reviews (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references auth.users (id) on delete cascade default auth.uid(),
  card_id       text not null check (char_length(card_id) <= 100),
  kind          text not null check (kind in ('acronym', 'port', 'mc', 'pbqrow', 'pbq', 'pbqfull')),
  objective     text check (objective ~ '^[1-5]\.[0-9]$'),
  domain        smallint check (domain between 1 and 5),
  correct       boolean not null,
  confidence    text check (confidence in ('sure', 'unsure', 'guess')),        -- null for full PBQs (no confidence step)
  rating        smallint not null check (rating between 1 and 4),      -- FSRS: 1 Again, 2 Hard, 3 Good, 4 Easy
  latency_ms    integer check (latency_ms between 0 and 3600000),
  predicted     numeric(5,4) check (predicted between 0 and 1),               -- scheduler's recall estimate before answering
  variant       smallint check (variant between 0 and 20),                    -- which reworded version was shown (0 = original)
  error_tag     text check (error_tag in ('gap', 'mixup', 'qualifier', 'overthought', 'typo')),
  hypercorrect  boolean not null default false,                       -- wrong while "sure"
  was_new       boolean not null default false,
  phase         text check (char_length(phase) <= 20),
  stability     numeric(10,3),                                        -- after this review
  due_at        timestamptz,                                          -- after this review
  reviewed_at   timestamptz not null default now()
);
create index if not exists study_reviews_user_time on public.study_reviews (user_id, reviewed_at desc);
create index if not exists study_reviews_user_card on public.study_reviews (user_id, card_id);

alter table public.study_reviews enable row level security;

-- Own rows only. No update policy: the log is append-only (a later tag fix is a new row).
create policy "sr_select_own" on public.study_reviews for select to authenticated using ((select auth.uid()) = user_id);
create policy "sr_insert_own" on public.study_reviews for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "sr_delete_own" on public.study_reviews for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.study_reviews from anon, authenticated;
grant select, insert, delete on public.study_reviews to authenticated;
