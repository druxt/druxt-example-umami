<template>
  <!-- The bar every Druxt example has. Its links are the ones Drupal's config
       page names, and nuxt.config.js has the rest. -->
  <DruxtExampleBar v-bind="links" />
</template>

<script>
import { demoMixin } from '~/utils/demo'

// The panels from the side that lie over the page, as a dialog does.
const SIDEBARS = ['menu', 'search']

export default {
  mixins: [demoMixin],

  computed: {
    /** An address Drupal does not have leaves the one in nuxt.config.js. */
    links: ({ demo }) =>
      Object.fromEntries(
        ['source', 'docs', 'discord']
          .map((name) => [name, demo[name].href])
          .filter(([, href]) => href)
      ),
  },

  // The tools' panels leave the screen while the site has a dialog or one of
  // its own panels open, and come back as they were.
  mounted() {
    this.open = new Set()
    this.$root.$on('bv::modal::show', this.onModalShow)
    this.$root.$on('bv::modal::hidden', this.onModalHidden)
    this.$root.$on('bv::collapse::state', this.onSidebar)
  },

  beforeDestroy() {
    this.$root.$off('bv::modal::show', this.onModalShow)
    this.$root.$off('bv::modal::hidden', this.onModalHidden)
    this.$root.$off('bv::collapse::state', this.onSidebar)
    this.open.clear()
    this.step()
  },

  methods: {
    onModalShow(event, id) {
      this.open.add(`modal ${id}`)
      this.step()
    },

    onModalHidden(event, id) {
      this.open.delete(`modal ${id}`)
      this.step()
    },

    onSidebar(id, shown) {
      if (!SIDEBARS.includes(id)) return
      this.open[shown ? 'add' : 'delete'](id)
      this.step()
    },

    step() {
      if (this.$druxtExample.away) this.$druxtExample.away(this.open.size > 0)
    },
  },
}
</script>
