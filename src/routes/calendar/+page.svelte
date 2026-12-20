<script lang="ts">
  import { onMount } from 'svelte';
  let { data } = $props();
  let js = $state(false);
  let copied = $state(false);
  onMount(() => (js = true));
  async function copy() {
    await navigator.clipboard.writeText(data.https);
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }
</script>

<svelte:head><title>Calendar · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Calendar</h1><p>Every open due date for your pets, in your phone calendar.</p></div>
<div class="pp-body">
  <section class="pp-form">
    <a class="pp-btn pp-btn-primary" href={data.webcal}>Subscribe in calendar</a>
    <label class="pp-field">Calendar link
      <input readonly value={data.https} onfocus={(e) => e.currentTarget.select()} />
    </label>
    {#if js}<div class="pp-form-actions"><button type="button" class="pp-btn" onclick={copy}>{copied ? 'Copied' : 'Copy link'}</button></div>{/if}
    <p class="pp-note">Keep this link private. Anyone who has it can see your pets' due dates.</p>
  </section>

  <section class="pp-note">
    <h2 class="pp-h2">iPhone</h2>
    <ol>
      <li>Open this page on your iPhone.</li>
      <li>Tap "Subscribe in calendar".</li>
      <li>Tap "Subscribe" in Apple Calendar.</li>
    </ol>
    <h2 class="pp-h2">Android</h2>
    <ol>
      <li>Copy the link above.</li>
      <li>On a computer, open calendar.google.com.</li>
      <li>Next to "Other calendars", choose "From URL". Paste the link and add the calendar.</li>
      <li>The calendar then appears in Google Calendar on your phone.</li>
    </ol>
    <p>Google Calendar refreshes a subscribed link every 12 to 24 hours. A new record can take that long to appear. Google may also ignore the alert one day before.</p>
  </section>

  <section class="pp-note">
    <h2 class="pp-h2">Reset link</h2>
    <p>Reset the link if someone else has it. The old link stops working at once. Subscribe again with the new link.</p>
    <details>
      <summary class="pp-btn">Reset link</summary>
      <form method="POST" action="?/reset" class="pp-form">
        <p class="pp-error">Your calendar apps lose this feed until you subscribe with the new link.</p>
        <div class="pp-form-actions"><button class="pp-btn pp-btn-primary">Yes, reset the link</button></div>
      </form>
    </details>
  </section>
  <p class="pp-links"><a href="/">Back to home</a></p>
</div>
