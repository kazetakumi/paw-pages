<script lang="ts">
  import RecordFields from '../../../../lib/RecordFields.svelte';
  let { data, form } = $props();
  const v = $derived(form?.values ?? data.values);
  let kind = $state(v.kind);
  let title = $state(v.title);
  const errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<svelte:head><title>Edit {data.values.title} · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Edit {data.values.title} · {data.petName}</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST" action="?/save">
    {#if errors.form}<p class="pp-error" role="alert">{errors.form}</p>{/if}
    <RecordFields suggestions={data.suggestions} {v} {errors} bind:kind bind:title />
    <div class="pp-form-actions">
      <button class="pp-btn pp-btn-primary">Save changes</button>
      <a class="pp-btn" href="/pets/{data.petId}">Cancel</a>
    </div>
  </form>

  <details class="pp-delete">
    <summary class="pp-btn">Delete record</summary>
    <form method="POST" action="?/delete">
      <p>Delete this record? This cannot be undone.</p>
      <button class="pp-btn">Yes, delete</button>
    </form>
  </details>
</div>
