<script lang="ts">
  let { v, errors }: { v?: { name: string; species: string; breed: string; sex: string; dob: string; approx: boolean }; errors: Record<string, string> } = $props();
</script>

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
