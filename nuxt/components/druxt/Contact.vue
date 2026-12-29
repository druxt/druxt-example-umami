<script>
import DruxtModule from 'druxt/dist/components/DruxtModule.vue'

/**
 * A Drupal contact form's page: the form for a new message of its type. The
 * form's wrapper carries the page's heading, so the contact form's own label
 * would be a third title under the page title.
 */
export default {
  name: 'DruxtContact',

  extends: DruxtModule,

  props: {
    type: { type: String, required: true },
    uuid: { type: String, required: true },
  },

  data: () => ({ form: null }),

  druxt: {
    componentOptions: () => [['Default']],

    async fetchData() {
      const lang = this.lang
      const { data } = await this.$store.dispatch('druxt/getResource', {
        type: this.type,
        id: this.uuid,
        prefix: lang,
      })
      if (this.isFetchCurrent(lang)) this.form = data
    },

    stored: ({ $store, lang, type, uuid }) => {
      const form = ($store.state.druxt.resources[type] || {})[uuid]
      return { key: uuid, held: !!(form || {})[lang] }
    },

    slots(h) {
      const id = ((this.form || {}).attributes || {}).drupal_internal__id
      return {
        default: () =>
          id &&
          h('DruxtEntityForm', { props: { type: `contact_message--${id}` } }),
      }
    },
  },
}
</script>
