<script lang="ts">
  let { form } = $props();
</script>

<h1>Set a new password</h1>
<form method="POST">
  {#if form?.error}<p role="alert">{form.error}</p>{/if}
  <p><label>New password <input name="password" type="password" required minlength="8" autocomplete="new-password" /></label></p>
  <button>Set password</button>
</form>
