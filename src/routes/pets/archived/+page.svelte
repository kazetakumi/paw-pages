<script lang="ts">
  let { data } = $props();
  import { reasons } from '#lib/reasons';
</script>

<svelte:head><title>Archived pets · Paw Pages</title></svelte:head>

<div class="pp-status">
  <p><a class="pp-back" href="/">All pets</a></p>
  <h1>Archived pets</h1>
</div>
<div class="pp-body">
  {#if data.pets.length}
    <ul class="pp-records">
      {#each data.pets as p (p.id)}
        <li class="pp-record"><div class="pp-record-name"><a class="pp-back" href="/pets/{p.id}">{p.name}</a></div><p>{reasons[p.reason as keyof typeof reasons]}</p></li>
      {/each}
    </ul>
  {:else}
    <p class="pp-note">No archived pets.</p>
  {/if}
</div>
