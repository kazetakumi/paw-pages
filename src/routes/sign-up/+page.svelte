<script lang="ts">
  let { form } = $props();
</script>

<svelte:head><title>Sign up · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Sign up</h1></div>
<div class="pp-body">
  {#if form?.sent}
    <p class="pp-note">Check your email. We sent a confirmation link to {form.sent}.</p>
  {:else}
    <form class="pp-form" method="POST">
      {#if form?.error}<p class="pp-error" role="alert">{form.error}</p>{/if}
      <label class="pp-field">Name <input name="name" value={form?.name ?? ''} required autocomplete="name" /></label>
      <label class="pp-field">Email <input name="email" type="email" value={form?.email ?? ''} required autocomplete="email" /></label>
      <label class="pp-field">Password <input name="password" type="password" required minlength="8" autocomplete="new-password" /></label>
      <div class="pp-form-actions"><button class="pp-btn pp-btn-primary">Sign up</button></div>
    </form>
  {/if}
  <p class="pp-links"><a href="/sign-in">Sign in</a></p>
</div>
