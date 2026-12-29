<template>
  <div class="banner">
    <div
      class="banner__media"
      :class="{ 'banner__media--held': held }"
      :style="held ? { width: `${held}px` } : null"
      @load.capture="hold"
    >
      <slot name="field_media_image" />
    </div>
    <div class="banner__scrim" />

    <b-container>
      <div class="banner__body">
        <span class="banner__kicker">{{
          kicker || $t('home.recipeOfWeek')
        }}</span>

        <h2 class="banner__title">{{ fields.field_title.data }}</h2>

        <p class="banner__summary">{{ fields.field_summary.data }}</p>

        <div class="d-flex align-items-center flex-wrap" style="gap: 1.25rem">
          <b-button
            v-bind="linkProps(fields.field_content_link.data)"
            variant="primary"
          >
            {{ fields.field_content_link.data.title }}
            <span class="sr-only">: {{ fields.field_title.data }}</span>
          </b-button>
        </div>
      </div>
    </b-container>
  </div>
</template>

<script>
import { DruxtEntityMixin } from 'druxt-entity'
import { babelEntity } from '~/mixins/babel'
import { linkMixin } from '~/utils/link'

export default {
  mixins: [DruxtEntityMixin, babelEntity, linkMixin],

  props: {
    /** Editorial eyebrow above the banner title; the locale's when unset. */
    kicker: {
      type: String,
      default: null,
    },
  },

  data: () => ({
    // The image's own width while it is narrower than the banner, else 0.
    held: 0,
  }),

  // A generated page's image can finish loading before hydration.
  mounted() {
    if ((this.media() || {}).complete) this.hold()
  },

  beforeDestroy() {
    if (this.observer) this.observer.disconnect()
  },

  methods: {
    media() {
      return this.$el.querySelector('.banner__media img')
    },

    // Holds an image narrower than the banner at its own width (theme.scss).
    hold() {
      const media = this.media()
      if (!media) return
      const fit = () => {
        this.held =
          media.naturalWidth < this.$el.clientWidth ? media.naturalWidth : 0
      }
      fit()
      if (!this.observer && window.ResizeObserver) {
        this.observer = new ResizeObserver(fit)
        this.observer.observe(this.$el)
      }
    },
  },
}
</script>

<!--
  No scoped styles. The banner's height and scrim direction live in
  assets/scss/theme.scss (.banner and its @media (max-width: 767.98px) block)
  so there is a single source of truth — the earlier scoped rule set a
  competing height at a breakpoint 0.98px away from the theme's, and neither
  matched at 767.5px.

  The old banner used background-attachment: fixed, which janks on iOS. It is a
  real <img> with a gradient scrim now, so the photograph can be object-fit
  cropped per breakpoint.
-->
