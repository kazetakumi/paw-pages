<script lang="ts">
  import DueList from '../lib/DueList.svelte';
  import { showDate, relative } from '#lib/date';
  import { kinds } from '#lib/kinds';
  let { data } = $props();
  const overdue = $derived(data.due.filter((d) => d.overdue));
  const first = $derived(data.due[0]);
  const dueToday = $derived(!overdue.length && first?.days === 0);
  // overdue: the rest are the not-overdue items; otherwise everything after the first
  const more = $derived(overdue.length ? data.due.filter((d) => !d.overdue) : data.due.slice(1));
  const span = $derived(Math.max(0, ...more.map((d) => d.days)));
  const tints = ['', 'slate', 'moss'];
  const tint = (name: string) => tints[name.codePointAt(0)! % 3];
</script>

<svelte:head><title>Paw Pages</title></svelte:head>

<div class="pp-status">
  {#if data.pets.length === 0}
    <h1>{data.archived ? `Hello, ${data.name}.` : `Welcome, ${data.name}.`}</h1>
    <p>{data.archived ? 'No active pets.' : 'No pets yet.'}</p>
  {:else if first}
    <h1>
      {#if overdue.length}
        <span class="pp-overdue">{overdue.length} overdue.</span>
        {#if overdue.length === 1}{first.petName}’s {first.title} was due <span class="pp-nowrap">{showDate(first.due)}</span>.{:else}The oldest is {first.petName}’s {first.title}, due <span class="pp-nowrap">{showDate(first.due)}</span>.{/if}
      {:else if dueToday}
        Due today: {first.petName}’s {first.title}.
      {:else}
        Next: {first.petName}’s {first.title}, <span class="pp-nowrap">{showDate(first.due)}</span> ({relative(first.days)}).
      {/if}
    </h1>
    {#if more.length}<p>{more.length} more due {span > 0 ? `in the next ${span === 1 ? '1 day' : `${span} days`}` : 'today'}.</p>{/if}
  {:else}
    <h1>Nothing due.</h1>
    <p>{data.pets.length === 1 ? 'Your pet is up to date.' : `All ${data.pets.length} pets are up to date.`}</p>
  {/if}
</div>

<div class="pp-body" class:pp-body-two={data.due.length}>
  {#if data.due.length}
    <section aria-labelledby="due">
      <h2 class="pp-h2" id="due">Due <small>oldest first</small></h2>
      <DueList rows={data.due} home />
    </section>
  {/if}
  <section aria-labelledby="pets">
    <h2 class="pp-h2" id="pets">Pets</h2>
    {#if data.pets.length === 0}
      <div class="pp-empty">
        <p>{data.archived ? 'Add a pet to start keeping its records.' : 'Add your first pet to start keeping its records in one place.'}</p>
        <a class="pp-btn pp-btn-primary" href="/pets/new">Add pet</a>
      </div>
    {:else}
      <div class="pp-pets">
        {#each data.pets as pet (pet.id)}
          <article class="pp-pet" class:is-overdue={pet.next?.overdue}>
            {#if pet.photo}
              <img class="pp-photo" src="/photos/{pet.id}?v={encodeURIComponent(pet.photo)}" alt="" loading="lazy" onerror={(e) => { e.currentTarget.hidden = true; (e.currentTarget.nextElementSibling as HTMLElement).hidden = false; }} />
              <span class="pp-photo {tint(pet.name)}" aria-hidden="true" hidden>{[...pet.name.trim()][0].toUpperCase()}</span>
            {:else}
              <span class="pp-photo {tint(pet.name)}" aria-hidden="true">{[...pet.name.trim()][0].toUpperCase()}</span>
            {/if}
            <div>
              <div class="pp-pet-name"><a class="pp-pet-link" href="/pets/{pet.id}">{pet.name}</a></div>
              {#if pet.age}<div class="pp-pet-age">{pet.age}</div>{/if}
              {#if pet.next}<div class="pp-pet-next"><b>{pet.next.kind ? kinds[pet.next.kind] : pet.next.title}</b> · {showDate(pet.next.due)}<span class="pp-rel">{relative(pet.next.days)}</span></div>{/if}
            </div>
          </article>
        {/each}
        <a class="pp-add" href="/pets/new">Add pet</a>
      </div>
    {/if}
  </section>
  {#if data.archived}<p><a class="pp-back" href="/pets/archived">Archived pets ({data.archived})</a></p>{/if}
</div>

{#if data.pets.length}
  <div class="pp-fab pp-fab-mobile"><a class="pp-btn pp-btn-primary" href="/log">Log a record</a></div>
{/if}
