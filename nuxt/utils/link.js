import { getFrontendUrl, getLinkUrl, resolveLink } from 'druxt'

/**
 * Where a Drupal link field's item leads, as `to` or `href` for a button or
 * a link: Druxt's own answer, which keeps the language and the alias. Nothing
 * for an address that is not a page, a web, mail or phone address.
 */
export const linkMixin = {
  methods: {
    linkProps(item) {
      const link = resolveLink(getLinkUrl(item), {
        baseUrl: this.$druxt.settings.baseUrl,
        frontendUrl: getFrontendUrl(this.$ssrContext),
      })
      return link.to || /^(https?|mailto|tel):/i.test(link.href) ? link : {}
    },
  },
}
