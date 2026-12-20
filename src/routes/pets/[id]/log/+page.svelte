<script lang="ts">
  import { onMount } from 'svelte';
  import { showDate } from '#lib/date';
  import RecordFields from '../../../../lib/RecordFields.svelte';
  let { data, form } = $props();
  const v = $derived(form?.values);
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  let title = $state(form?.values?.title ?? '');
  let kind = $state(form?.values?.kind ?? '');
  let ticked = $state<Record<string, boolean>>(Object.fromEntries(data.open.map((o) => [o.id, form?.close ? form.close.includes(o.id) : same(o.title, title)])));
  let js = $state(false);
  onMount(() => { js = true; });
  const retick = () => { for (const o of data.open) ticked[o.id] = same(o.title, title); };
  const errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<svelte:head><title>Log a record · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Log a record for {data.pet.name}</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST">
    {#if errors.form}<p class="pp-error" role="alert">{errors.form}</p>{/if}
    <RecordFields suggestions={data.suggestions} v={{ given: v?.given ?? data.today, due: v?.due ?? '', vet: v?.vet ?? '', note: v?.note ?? '' }} {errors} bind:kind bind:title ontitle={retick}>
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
    </RecordFields>
    <div class="pp-form-actions">
      <button class="pp-btn pp-btn-primary">Save record</button>
      <a class="pp-btn" href="/pets/{data.pet.id}">Cancel</a>
    </div>
  </form>
</div>
