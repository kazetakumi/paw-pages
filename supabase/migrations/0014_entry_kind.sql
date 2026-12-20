-- What kind of record an entry is. v3.
--
-- v3 logs two kinds of record, a vaccination and a deworming, and shows them
-- in separate sections on the pet page. A column the app can group by is
-- cheaper and safer than guessing from the free-text `title`.
--
-- Nullable on purpose: null means an entry of another type, written by v1 or
-- v2. Those rows keep working and show read-only under "Other records".
--
-- Additive: one new nullable column. Valid at once because every existing row
-- is null.

alter table pawpages_entries
  add column kind text
    constraint pawpages_entry_kind_is_known check (kind in ('vaccination', 'deworming'));
