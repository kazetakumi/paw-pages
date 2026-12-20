<script lang="ts">
  let { data } = $props();
</script>

<svelte:head><title>Log a record · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Log a record</h1><p>Choose a pet.</p></div>
<div class="pp-body">
  <div class="pp-choose">
    {#each data.pets as pet (pet.id)}
      <a class="pp-add pp-choose-link" href="/pets/{pet.id}/log">{pet.name}</a>
    {/each}
  </div>
</div>
