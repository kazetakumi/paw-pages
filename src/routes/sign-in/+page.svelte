<script lang="ts">
  let { form } = $props();
</script>

<svelte:head><title>Sign in · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Sign in</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST">
    {#if form?.error}<p class="pp-error" role="alert">{form.error}</p>{/if}
    <label class="pp-field">Email <input name="email" type="email" value={form?.email ?? ''} required autocomplete="email" /></label>
    <label class="pp-field">Password <input name="password" type="password" required autocomplete="current-password" /></label>
    <div class="pp-form-actions"><button class="pp-btn pp-btn-primary">Sign in</button></div>
  </form>
  <p class="pp-links"><a href="/sign-up">Sign up</a> · <a href="/reset-password">Forgot password?</a></p>
</div>
