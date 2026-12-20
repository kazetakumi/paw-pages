<script lang="ts">
  let { form } = $props();
  const v = $derived(form?.values);
  const errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<svelte:head><title>Add pet · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Add pet</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST">
    {#if errors.form}<p class="pp-error" role="alert">{errors.form}</p>{/if}
    <label class="pp-field">Name
      <input name="name" value={v?.name ?? ''} required maxlength="60" />
      {#if errors.name}<span class="pp-error pp-error-field" role="alert">{errors.name}</span>{/if}
    </label>
    <label class="pp-field">Species
      <input name="species" value={v?.species ?? 'Cat'} required maxlength="40" />
      {#if errors.species}<span class="pp-error pp-error-field" role="alert">{errors.species}</span>{/if}
    </label>
    <label class="pp-field">Breed <small>optional</small>
      <input name="breed" value={v?.breed ?? ''} maxlength="60" />
      {#if errors.breed}<span class="pp-error pp-error-field" role="alert">{errors.breed}</span>{/if}
    </label>
    <label class="pp-field">Sex <small>optional</small>
      <select name="sex">
        <option value="">Not set</option>
        <option value="male" selected={v?.sex === 'male'}>Male</option>
        <option value="female" selected={v?.sex === 'female'}>Female</option>
      </select>
      {#if errors.sex}<span class="pp-error pp-error-field" role="alert">{errors.sex}</span>{/if}
    </label>
    <label class="pp-field">Date of birth <small>optional</small>
      <input name="dob" type="date" value={v?.dob ?? ''} />
      {#if errors.dob}<span class="pp-error pp-error-field" role="alert">{errors.dob}</span>{/if}
    </label>
    <label class="pp-check"><input type="checkbox" name="approx" checked={v?.approx ?? false} /> Date of birth is approximate</label>
    <div class="pp-form-actions">
      <button class="pp-btn pp-btn-primary">Save pet</button>
      <a class="pp-btn" href="/">Cancel</a>
    </div>
  </form>
</div>
