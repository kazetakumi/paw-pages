<script lang="ts">
  import { showDate, relative } from '#lib/date';
  import { kinds } from '#lib/kinds';
  import type { DueRow } from '#lib/server/due';
  let { rows, pet = true, home = false }: { rows: DueRow[]; pet?: boolean; home?: boolean } = $props();
  const tints = ['', 'slate', 'moss'];
</script>

<ol class="pp-ledger">
  {#each rows as r (r.id)}
    <li class="pp-row" class:is-overdue={r.overdue} class:pp-row-solo={!pet}>
      {#if pet}<span class="pp-photo {tints[r.petName.codePointAt(0)! % 3]}" aria-hidden="true">{[...r.petName.trim()][0].toUpperCase()}</span>{/if}
      <div>
        <div class="pp-row-what">{r.title}</div>
        {#if pet || r.kind}<div class="pp-row-who">{#if pet}<a class="pp-pet-link" href="/pets/{r.petId}">{r.petName}</a>{#if r.kind}{' · '}{/if}{/if}{r.kind ? kinds[r.kind] : ''}</div>{/if}
      </div>
      <div class="pp-row-when"><span class="pp-date">{showDate(r.due)}</span><span class="pp-rel">{relative(r.days)}</span>
        <a class="pp-btn pp-done" href="/records/{r.id}/event.ics" aria-label="Add {r.title} to calendar">Add to calendar</a>
        <form method="POST" action="/pets/{r.petId}?/done"><input type="hidden" name="id" value={r.id} />{#if home}<input type="hidden" name="back" value="home" />{/if}<button class="pp-btn pp-done" aria-label="Mark {r.title} done">Mark done</button></form>
      </div>
    </li>
  {/each}
</ol>
