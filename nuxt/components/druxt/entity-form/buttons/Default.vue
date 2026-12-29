<template>
  <b-button-toolbar>
    <b-button variant="primary" @click="$parent.$emit('submit')">
      {{ $t('form.submit') }}
    </b-button>
    <b-button class="ml-2" @click="$parent.$emit('reset')">{{
      $t('form.reset')
    }}</b-button>
  </b-button-toolbar>
</template>

<script>
import { BButtonToolbar } from 'bootstrap-vue'

export default {
  components: { BButtonToolbar },
}
</script>
