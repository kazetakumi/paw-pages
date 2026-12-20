<script lang="ts">
  let { data } = $props();
  const tints = ['', 'slate', 'moss'];
  const tint = (name: string) => tints[name.codePointAt(0)! % 3];
</script>

<svelte:head><title>Paw Pages</title></svelte:head>

<div class="pp-status">
  <h1>Hello, {data.name}.</h1>
  <p>{data.pets.length === 0 ? 'No pets yet.' : data.pets.length === 1 ? '1 pet.' : `${data.pets.length} pets.`}</p>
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
            <span class="pp-photo {tint(pet.name)}" aria-hidden="true">{pet.name.trim()[0].toUpperCase()}</span>
            <div>
              <div class="pp-pet-name">{pet.name}</div>
              {#if pet.age}<div class="pp-pet-age">{pet.age}</div>{/if}
            </div>
          </article>
        {/each}
        <a class="pp-add" href="/pets/new">Add pet</a>
      </div>
    {/if}
  </section>
</div>
