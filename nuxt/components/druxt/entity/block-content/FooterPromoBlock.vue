<template>
  <div class="promo">
    <!-- v-if, so a missing image collapses instead of reserving two thirds
         of the band for nothing. -->
    <div v-if="$scopedSlots.field_media_image" class="promo__cover">
      <slot name="field_media_image" />
    </div>

    <div class="promo__body">
      <span class="promo__kicker">{{ $t('home.inPrint') }}</span>

      <h2 class="promo__title">
        <slot name="field_title" />
      </h2>

      <slot
        name="field_summary"
        :wrapper="{ class: 'promo__summary', component: 'div' }"
      />

      <!-- The block's title, read out after a label like "Find out more". -->
      <b-button v-if="link" v-bind="linkProps(link)" variant="secondary">
        {{ link.title }}
        <span v-if="title" class="sr-only">: {{ title }}</span>
      </b-button>
    </div>
  </div>
</template>

<script>
import { DruxtEntityMixin } from 'druxt-entity'
import { linkMixin } from '~/utils/link'

export default {
  mixins: [DruxtEntityMixin, linkMixin],

  computed: {
    link: ({ fields }) => (fields.field_content_link || {}).data,
    title: ({ fields }) => (fields.field_title || {}).data,
  },
}
</script>
