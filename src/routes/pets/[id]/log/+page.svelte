<script lang="ts">
  import { showDate } from '#lib/date';
  let { data, form } = $props();
  const v = $derived(form?.values);
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  let title = $state('');
  let kind = $state('');
  let ticked = $state<Record<string, boolean>>({});
  let js = $state(false);
  $effect(() => {
    js = true;
    title = form?.values?.title ?? '';
    kind = form?.values?.kind ?? '';
    ticked = Object.fromEntries(data.open.map((o) => [o.id, form?.close ? form.close.includes(o.id) : same(o.title, title)]));
  });
  const retick = () => { for (const o of data.open) ticked[o.id] = same(o.title, title); };
  const errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<svelte:head><title>Log a record · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Log a record for {data.pet.name}</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST">
    {#if errors.form}<p class="pp-error" role="alert">{errors.form}</p>{/if}
    <fieldset class="pp-kind" aria-describedby={errors.kind ? 'kind-error' : undefined}>
      <legend>Kind</legend>
      <label><input type="radio" name="kind" value="vaccination" onchange={(e) => kind = e.currentTarget.value} aria-invalid={!!errors.kind} checked={v?.kind === 'vaccination'} required /> Vaccination</label>
      <label><input type="radio" name="kind" value="deworming" onchange={(e) => kind = e.currentTarget.value} aria-invalid={!!errors.kind} checked={v?.kind === 'deworming'} /> Deworming</label>
      {#if errors.kind}<span id="kind-error" class="pp-error pp-error-field" role="alert">{errors.kind}</span>{/if}
    </fieldset>
    <label class="pp-field">Name
      <input name="title" oninput={(e) => { title = e.currentTarget.value; retick(); }} aria-invalid={!!errors.title} aria-describedby={errors.title ? 'title-error' : undefined} value={v?.title ?? ''} required />
      {#if errors.title}<span id="title-error" class="pp-error pp-error-field" role="alert">{errors.title}</span>{/if}
    </label>
    <label class="pp-field">Date given
      <input name="given" type="date" aria-invalid={!!errors.given} aria-describedby={errors.given ? 'given-error' : undefined} value={v?.given ?? data.today} required />
      {#if errors.given}<span id="given-error" class="pp-error pp-error-field" role="alert">{errors.given}</span>{/if}
    </label>
    <label class="pp-field">Next due <small>optional</small>
      <input name="due" type="date" aria-invalid={!!errors.due} aria-describedby={errors.due ? 'due-error' : undefined} value={v?.due ?? ''} />
      {#if errors.due}<span id="due-error" class="pp-error pp-error-field" role="alert">{errors.due}</span>{/if}
    </label>
    <label class="pp-field">Vet or clinic <small>optional</small>
      <input name="vet" aria-invalid={!!errors.vet} aria-describedby={errors.vet ? 'vet-error' : undefined} value={v?.vet ?? ''} />
      {#if errors.vet}<span id="vet-error" class="pp-error pp-error-field" role="alert">{errors.vet}</span>{/if}
    </label>
    <label class="pp-field">Note <small>optional</small>
      <textarea name="note" rows="3" aria-invalid={!!errors.note} aria-describedby={errors.note ? 'note-error' : undefined}>{v?.note ?? ''}</textarea>
      {#if errors.note}<span id="note-error" class="pp-error pp-error-field" role="alert">{errors.note}</span>{/if}
    </label>
    {#each [['vaccination', 'Vaccination'], ['deworming', 'Deworming']] as [k, label] (k)}
      {@const items = data.open.filter((o) => o.kind === k)}
      {#if items.length}
        <fieldset class="pp-kind" hidden={js && kind !== k}>
          <legend>Close these {label.toLowerCase()} due dates</legend>
          {#each items as o (o.id)}
            <label><input type="checkbox" name="close" value={o.id} checked={js ? ticked[o.id] : form?.close ? form.close.includes(o.id) : false} onchange={(e) => ticked[o.id] = e.currentTarget.checked} /> {o.title} · due {showDate(o.due)}</label>
          {/each}
        </fieldset>
      {/if}
    {/each}
    <div class="pp-form-actions">
      <button class="pp-btn pp-btn-primary">Save record</button>
      <a class="pp-btn" href="/pets/{data.pet.id}">Cancel</a>
    </div>
  </form>
</div>
