<script lang="ts">
  import { showDate } from '#lib/date';
  import DueList from '../../../lib/DueList.svelte';
  const tints = ['', 'slate', 'moss'];
  let { data } = $props();
  const pet = $derived(data.pet);
  const sections = $derived([
    { id: 'vaccinations', title: 'Vaccinations', rows: data.vaccinations, empty: 'No vaccinations logged.' },
    { id: 'dewormings', title: 'Dewormings', rows: data.dewormings, empty: 'No dewormings logged.' }
  ]);
</script>

<svelte:head><title>{pet.name} · Paw Pages</title></svelte:head>

{#snippet row(r: (typeof data.other)[number], label = 'Given')}
  <li class="pp-record">
    <div class="pp-record-name">{r.title}</div>
    <p>{label} {showDate(r.given)}{#if r.due}{' · '}{#if r.closed}Due {showDate(r.due)} · done{:else}Next due {showDate(r.due)}{/if}{/if}</p>
    {#if r.due && !r.closed}
      <form method="POST" action="?/done"><input type="hidden" name="id" value={r.id} /><button class="pp-btn" aria-label="Mark {r.title} done">Mark done</button></form>
    {/if}
    {#if r.kind}<a class="pp-btn" href="/records/{r.id}/edit" aria-label="Edit {r.title}">Edit</a>{/if}
    {#if r.vet}<p>{r.vet}</p>{/if}
    {#if r.note}<p>{r.note}</p>{/if}
  </li>
{/snippet}

<div class="pp-status">
  <p><a class="pp-back" href="/">All pets</a></p>
  <div class="pp-pet-head">
    {#if pet.photo}
      <img class="pp-photo pp-photo-head" src="/photos/{pet.id}?v={encodeURIComponent(pet.photo)}" alt="Photo of {pet.name}" onerror={(e) => { e.currentTarget.hidden = true; (e.currentTarget.nextElementSibling as HTMLElement).hidden = false; }} />
      <span class="pp-photo pp-photo-head {tints[pet.name.codePointAt(0)! % 3]}" aria-hidden="true" hidden>{[...pet.name.trim()][0].toUpperCase()}</span>
    {:else}
      <span class="pp-photo pp-photo-head {tints[pet.name.codePointAt(0)! % 3]}" aria-hidden="true">{[...pet.name.trim()][0].toUpperCase()}</span>
    {/if}
    <div>
      <h1>{pet.name}</h1>
      <a class="pp-back" href="/pets/{pet.id}/photo">{pet.photo ? 'Change photo' : 'Add photo'}</a>
    </div>
  </div>
  {#if pet.archived}<p>Archived. History is kept.</p>{/if}
</div>

<div class="pp-body">
  {#if data.due.length}
    <section aria-labelledby="due">
      <h2 class="pp-h2" id="due">Due <small>oldest first</small></h2>
      <DueList rows={data.due} pet={false} />
    </section>
  {/if}
  <section aria-labelledby="profile">
    <h2 class="pp-h2" id="profile">Profile</h2>
    <dl class="pp-profile">
      <dt>Species</dt><dd>{pet.species}</dd>
      {#if pet.breed}<dt>Breed</dt><dd>{pet.breed}</dd>{/if}
      {#if pet.sex}<dt>Sex</dt><dd>{pet.sex === 'male' ? 'Male' : 'Female'}</dd>{/if}
      {#if pet.dob}
        <dt>Born</dt><dd>{showDate(pet.dob)}{pet.approx ? ' (approx)' : ''}</dd>
        <dt>Age</dt><dd>{pet.age}</dd>
      {/if}
    </dl>
  </section>

  <div><a class="pp-btn pp-btn-primary" href="/pets/{pet.id}/log">Log a record</a></div>

  {#each sections as s (s.id)}
    <section aria-labelledby={s.id}>
      <h2 class="pp-h2" id={s.id}>{s.title}</h2>
      {#if s.rows.length}
        <ul class="pp-records">{#each s.rows as r (r.id)}{@render row(r)}{/each}</ul>
      {:else}
        <p class="pp-note">{s.empty}</p>
      {/if}
    </section>
  {/each}

  {#if data.other.length}
    <section aria-labelledby="other">
      <h2 class="pp-h2" id="other">Other records</h2>
      <ul class="pp-records">{#each data.other as r (r.id)}{@render row(r, 'On')}{/each}</ul>
    </section>
  {/if}
</div>
