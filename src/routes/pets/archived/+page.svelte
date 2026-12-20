<script lang="ts">
  let { data } = $props();
  const reasons: Record<string, string> = { passed_away: 'Passed away', rehomed: 'Rehomed', other: 'Other' };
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
        <li class="pp-record"><div class="pp-record-name"><a href="/pets/{p.id}">{p.name}</a></div><p>{reasons[p.reason]}</p></li>
      {/each}
    </ul>
  {:else}
    <p class="pp-note">No archived pets.</p>
  {/if}
</div>
