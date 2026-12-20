<script lang="ts">
  import PetFields from '../../../../lib/PetFields.svelte';
  let { data, form } = $props();
  const v = $derived(form?.values ?? data.values);
  const errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<svelte:head><title>Edit {data.values.name} · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Edit {data.values.name}</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST">
    {#if errors.form}<p class="pp-error" role="alert">{errors.form}</p>{/if}
    <PetFields {v} {errors} />
    <div class="pp-form-actions">
      <button class="pp-btn pp-btn-primary">Save changes</button>
      <a class="pp-btn" href="/pets/{data.id}">Cancel</a>
    </div>
  </form>
</div>
