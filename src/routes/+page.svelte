<script lang="ts">
  let { data } = $props();
  const tints = ['', 'slate', 'moss'];
  const tint = (name: string) => tints[name.codePointAt(0)! % 3];
</script>

<svelte:head><title>Paw Pages</title></svelte:head>

<div class="pp-status">
  {#if data.pets.length === 0}
    <h1>Welcome, {data.name}.</h1>
    <p>No pets yet.</p>
  {:else}
    <h1>Nothing due.</h1>
    <p>{data.pets.length === 1 ? 'Your pet is up to date.' : `All ${data.pets.length} pets are up to date.`}</p>
  {/if}
</div>

<div class="pp-body">
  <section aria-labelledby="pets">
    <h2 class="pp-h2" id="pets">Pets</h2>
    {#if data.pets.length === 0}
      <div class="pp-empty">
        <p>Add your first pet to start keeping its records in one place.</p>
        <a class="pp-btn pp-btn-primary" href="/pets/new">Add pet</a>
      </div>
    {:else}
      <div class="pp-pets">
        {#each data.pets as pet (pet.id)}
          <article class="pp-pet">
            {#if pet.photo}
              <img class="pp-photo" src="/photos/{pet.id}?v={encodeURIComponent(pet.photo)}" alt="" loading="lazy" onerror={(e) => { e.currentTarget.hidden = true; (e.currentTarget.nextElementSibling as HTMLElement).hidden = false; }} />
              <span class="pp-photo {tint(pet.name)}" aria-hidden="true" hidden>{[...pet.name.trim()][0].toUpperCase()}</span>
            {:else}
              <span class="pp-photo {tint(pet.name)}" aria-hidden="true">{[...pet.name.trim()][0].toUpperCase()}</span>
            {/if}
            <div>
              <div class="pp-pet-name"><a class="pp-pet-link" href="/pets/{pet.id}">{pet.name}</a></div>
              {#if pet.age}<div class="pp-pet-age">{pet.age}</div>{/if}
            </div>
          </article>
        {/each}
        <a class="pp-add" href="/pets/new">Add pet</a>
      </div>
    {/if}
  </section>
</div>

{#if data.pets.length}
  <div class="pp-fab pp-fab-mobile"><a class="pp-btn pp-btn-primary" href="/log">Log a record</a></div>
{/if}
