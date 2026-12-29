<template>
  <div class="site-footer__grid">
    <!-- The disclaimer block: the brand column, and the base line. -->
    <slot name="umami_disclaimer" />

    <!-- Each column is a Babelfish section: the menu as Drupal holds it in
         the other language, the demo links in the site's own strings. -->
    <AppBabel
      id="site:footer-menu"
      v-slot="{ t, title }"
      class="site-footer__col site-footer__col--menu"
      menu="footer"
      tag="nav"
    >
      <DruxtMenu class="site-footer__menu" component="div" name="footer">
        <template #default="{ items }">
          <span class="site-footer__kicker">{{ t('site.magazine') }}</span>
          <DruxtMenuItem
            v-for="item in items"
            :key="item.entity.id"
            :item="item"
          />
        </template>

        <template #item="{ item: { entity }, to }">
          <nuxt-link class="site-footer__link" :to="to">
            {{ title(entity) }}
          </nuxt-link>
        </template>
      </DruxtMenu>
    </AppBabel>

    <AppBabel
      id="site:footer-demo"
      v-slot="{ t }"
      class="site-footer__col site-footer__col--demo"
    >
      <span class="site-footer__kicker site-footer__kicker--demo">{{
        t('site.thisDemo')
      }}</span>
      <nuxt-link
        class="site-footer__link site-footer__link--demo"
        to="/entity-explorer"
      >
        Entity Explorer
      </nuxt-link>
      <nuxt-link class="site-footer__link site-footer__link--demo" to="/play">
        Umami Go
      </nuxt-link>
      <a
        v-for="link in links"
        :key="link.href"
        class="site-footer__link site-footer__link--demo"
        :href="link.href"
        rel="noopener"
        target="_blank"
      >
        {{ link.title }}
      </a>
    </AppBabel>
  </div>
</template>

<script>
import { DruxtBlocksRegionMixin } from 'druxt-blocks'
import { demoMixin } from '~/utils/demo'
import { storybookMixin } from '~/utils/storybook'
/**
 * The `bottom` region. It used to render the disclaimer block alone, which
 * left the site with a one-line footer. The footer menu is pulled in here
 * directly (DruxtMenu name="footer"): MenuBlockFooter filters that menu down
 * to a single contact button, so every other item was being discarded.
 */

export default {
  mixins: [DruxtBlocksRegionMixin, demoMixin, storybookMixin],

  computed: {
    /** The Druxt links from Drupal's config page, with this environment's own Storybook. */
    links: ({ demo, storybookOrigin }) => [
      demo.source,
      demo.docs,
      demo.discord,
      { title: 'Storybook', href: storybookOrigin },
    ],
  },
}
</script>
