<script lang="ts">
  let { form } = $props();
</script>

<svelte:head><title>Set a new password · Paw Pages</title></svelte:head>

<div class="pp-status"><h1>Set a new password</h1></div>
<div class="pp-body">
  <form class="pp-form" method="POST">
    {#if form?.error}<p class="pp-error" role="alert">{form.error}</p>{/if}
    <label class="pp-field">New password <input name="password" type="password" required minlength="8" autocomplete="new-password" /></label>
    <div class="pp-form-actions"><button class="pp-btn pp-btn-primary">Set password</button></div>
  </form>
</div>
