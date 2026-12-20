<script lang="ts">
  import type { Snippet } from 'svelte';
  let { v, errors, suggestions, kind = $bindable(), title = $bindable(), ontitle, children }: {
    v: { given: string; due: string; vet: string; note: string };
    errors: Record<string, string>;
    suggestions: Record<string, string[]>;
    kind: string; title: string; ontitle?: () => void; children?: Snippet;
  } = $props();
  // Without a chosen kind, offer both lists, merged without case-insensitive duplicates.
  const names = $derived(suggestions[kind] ?? [...new Map([...suggestions.vaccination, ...suggestions.deworming].map((t) => [t.toLowerCase(), t])).values()]);
</script>

<fieldset class="pp-kind" aria-describedby={errors.kind ? 'kind-error' : undefined}>
  <legend>Kind</legend>
  <label><input type="radio" name="kind" value="vaccination" bind:group={kind} aria-invalid={!!errors.kind} required /> Vaccination</label>
  <label><input type="radio" name="kind" value="deworming" bind:group={kind} aria-invalid={!!errors.kind} /> Deworming</label>
  {#if errors.kind}<span id="kind-error" class="pp-error pp-error-field" role="alert">{errors.kind}</span>{/if}
</fieldset>
<label class="pp-field">Name
  <input name="title" list="title-names" bind:value={title} oninput={ontitle} aria-invalid={!!errors.title} aria-describedby={errors.title ? 'title-error' : undefined} required />
  <datalist id="title-names">{#each names as n (n)}<option value={n}></option>{/each}</datalist>
  {#if errors.title}<span id="title-error" class="pp-error pp-error-field" role="alert">{errors.title}</span>{/if}
</label>
{@render children?.()}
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
