<script lang="ts">
  let { data, form } = $props();
</script>

<svelte:head><title>Photo of {data.name} · Paw Pages</title></svelte:head>

<div class="pp-status">
  <p><a class="pp-back" href="/pets/{data.id}">Back to {data.name}</a></p>
  <h1>Photo of {data.name}</h1>
</div>
<div class="pp-body">
  <form class="pp-form" method="POST" enctype="multipart/form-data">
    {#if data.photo}<img class="pp-photo-large" src="/photos/{data.id}?v={encodeURIComponent(data.photo)}" alt="Current photo of {data.name}" />{/if}
    <label class="pp-field">{data.photo ? 'New photo' : 'Photo'}
      <input type="file" name="photo" accept="image/*" aria-invalid={!!form?.error} aria-describedby={form?.error ? 'photo-error' : undefined} required />
      {#if form?.error}<span id="photo-error" class="pp-error pp-error-field" role="alert">{form.error}</span>{/if}
    </label>
    <div class="pp-form-actions">
      <button class="pp-btn pp-btn-primary">Save photo</button>
      <a class="pp-btn" href="/pets/{data.id}">Cancel</a>
    </div>
  </form>
</div>
