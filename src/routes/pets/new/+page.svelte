<script lang="ts">
  let { form } = $props();
  const v = $derived(form?.values);
  const errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<svelte:head><title>Add pet · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Add pet</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST" enctype="multipart/form-data">
    {#if errors.form}<p class="pp-error" role="alert">{errors.form}</p>{/if}
    <label class="pp-field">Name
      <input name="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-error' : undefined} value={v?.name ?? ''} required />
      {#if errors.name}<span id="name-error" class="pp-error pp-error-field" role="alert">{errors.name}</span>{/if}
    </label>
    <label class="pp-field">Species
      <input name="species" aria-invalid={!!errors.species} aria-describedby={errors.species ? 'species-error' : undefined} value={v?.species ?? ''} required />
      {#if errors.species}<span id="species-error" class="pp-error pp-error-field" role="alert">{errors.species}</span>{/if}
    </label>
    <label class="pp-field">Breed <small>optional</small>
      <input name="breed" aria-invalid={!!errors.breed} aria-describedby={errors.breed ? 'breed-error' : undefined} value={v?.breed ?? ''} />
      {#if errors.breed}<span id="breed-error" class="pp-error pp-error-field" role="alert">{errors.breed}</span>{/if}
    </label>
    <label class="pp-field">Sex <small>optional</small>
      <select name="sex" aria-invalid={!!errors.sex} aria-describedby={errors.sex ? 'sex-error' : undefined}>
        <option value="">Not set</option>
        <option value="male" selected={v?.sex === 'male'}>Male</option>
        <option value="female" selected={v?.sex === 'female'}>Female</option>
      </select>
      {#if errors.sex}<span id="sex-error" class="pp-error pp-error-field" role="alert">{errors.sex}</span>{/if}
    </label>
    <label class="pp-field">Date of birth <small>optional</small>
      <input name="dob" aria-invalid={!!errors.dob} aria-describedby={errors.dob ? 'dob-error' : undefined} type="date" value={v?.dob ?? ''} />
      {#if errors.dob}<span id="dob-error" class="pp-error pp-error-field" role="alert">{errors.dob}</span>{/if}
    </label>
    <label class="pp-check"><input type="checkbox" name="approx" checked={v?.approx ?? false} /> Date of birth is approximate</label>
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
