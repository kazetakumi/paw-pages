<script lang="ts">
  import PetFields from '../../../lib/PetFields.svelte';
  let { form } = $props();
  const v = $derived(form?.values);
  const errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<svelte:head><title>Add pet · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Add pet</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST" enctype="multipart/form-data">
    {#if errors.form}<p class="pp-error" role="alert">{errors.form}</p>{/if}
    <PetFields {v} {errors} />
    <label class="pp-field">Photo <small>optional</small>
      <input type="file" name="photo" accept="image/*" aria-invalid={!!errors.photo} aria-describedby={errors.photo ? 'photo-error' : undefined} />
      {#if errors.photo}<span id="photo-error" class="pp-error pp-error-field" role="alert">{errors.photo}</span>{/if}
    </label>
    <div class="pp-form-actions">
      <button class="pp-btn pp-btn-primary">Save pet</button>
      <a class="pp-btn" href="/">Cancel</a>
    </div>
  </form>
</div>
