<script lang="ts">
  let { data, form } = $props();
  const v = $derived(form?.values ?? data.values);
  const errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<svelte:head><title>Edit record · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Edit record</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST" action="?/save">
    {#if errors.form}<p class="pp-error" role="alert">{errors.form}</p>{/if}
    <fieldset class="pp-kind" aria-describedby={errors.kind ? 'kind-error' : undefined}>
      <legend>Kind</legend>
      <label><input type="radio" name="kind" value="vaccination" aria-invalid={!!errors.kind} checked={v.kind === 'vaccination'} required /> Vaccination</label>
      <label><input type="radio" name="kind" value="deworming" aria-invalid={!!errors.kind} checked={v.kind === 'deworming'} /> Deworming</label>
      {#if errors.kind}<span id="kind-error" class="pp-error pp-error-field" role="alert">{errors.kind}</span>{/if}
    </fieldset>
    <label class="pp-field">Name
      <input name="title" aria-invalid={!!errors.title} aria-describedby={errors.title ? 'title-error' : undefined} value={v.title} required />
      {#if errors.title}<span id="title-error" class="pp-error pp-error-field" role="alert">{errors.title}</span>{/if}
    </label>
    <label class="pp-field">Date given
      <input name="given" type="date" aria-invalid={!!errors.given} aria-describedby={errors.given ? 'given-error' : undefined} value={v.given} required />
      {#if errors.given}<span id="given-error" class="pp-error pp-error-field" role="alert">{errors.given}</span>{/if}
    </label>
    <label class="pp-field">Next due <small>optional</small>
      <input name="due" type="date" aria-invalid={!!errors.due} aria-describedby={errors.due ? 'due-error' : undefined} value={v.due} />
      {#if errors.due}<span id="due-error" class="pp-error pp-error-field" role="alert">{errors.due}</span>{/if}
    </label>
    <label class="pp-field">Vet or clinic <small>optional</small>
      <input name="vet" aria-invalid={!!errors.vet} aria-describedby={errors.vet ? 'vet-error' : undefined} value={v.vet} />
      {#if errors.vet}<span id="vet-error" class="pp-error pp-error-field" role="alert">{errors.vet}</span>{/if}
    </label>
    <label class="pp-field">Note <small>optional</small>
      <textarea name="note" rows="3" aria-invalid={!!errors.note} aria-describedby={errors.note ? 'note-error' : undefined}>{v.note}</textarea>
      {#if errors.note}<span id="note-error" class="pp-error pp-error-field" role="alert">{errors.note}</span>{/if}
    </label>
    <div class="pp-form-actions">
      <button class="pp-btn pp-btn-primary">Save changes</button>
      <a class="pp-btn" href="/pets/{data.petId}">Cancel</a>
    </div>
  </form>

  <details class="pp-delete">
    <summary class="pp-btn">Delete record</summary>
    <form method="POST" action="?/delete">
      <p>Delete this record? This cannot be undone.</p>
      <button class="pp-btn pp-btn-primary">Yes, delete</button>
    </form>
  </details>
</div>
