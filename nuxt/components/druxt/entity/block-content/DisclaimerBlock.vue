<template>
  <div>
    <div class="site-footer__col">
      <span class="site-footer__wordmark">Umami</span>
      <span class="site-footer__kicker site-footer__kicker--brand">Umami</span>
      <slot name="field_disclaimer" :wrapper="{ class: 'disclaimer' }" />
    </div>

    <!-- On its own line under the footer's columns. -->
    <slot name="field_copyright" :wrapper="{ class: 'site-footer__base' }" />
  </div>
</template>

<script>
import { DruxtEntityMixin } from 'druxt-entity'

export default {
  mixins: [DruxtEntityMixin],
}
</script>
