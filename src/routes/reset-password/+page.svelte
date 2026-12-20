<script lang="ts">
  let { form } = $props();
</script>

<svelte:head><title>Reset password · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Reset password</h1></div>
<div class="pp-body">
  {#if form?.sent}
    <p class="pp-note">If that email has an account, we sent a reset link to it.</p>
  {:else}
    <form class="pp-form" method="POST">
      {#if form?.error}<p class="pp-error" role="alert">{form.error}</p>{/if}
      <label class="pp-field">Email <input name="email" type="email" value={form?.email ?? ''} required autocomplete="email" /></label>
      <div class="pp-form-actions"><button class="pp-btn pp-btn-primary">Send reset link</button></div>
    </form>
  {/if}
  <p class="pp-links"><a href="/sign-in">Sign in</a> · <a href="/sign-up">Sign up</a></p>
</div>
