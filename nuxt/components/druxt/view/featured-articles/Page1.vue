<template>
  <div>
    <!-- Header -->
    <b-row v-if="$scopedSlots.header">
      <b-col>
        <slot name="header" />
      </b-col>
    </b-row>

    <!-- The newest article leads at full width; the rest are cards. -->
    <article v-if="lead" class="article-lead">
      <nuxt-link class="article-lead__media" :to="lead.to">
        <DruxtEntity v-if="lead.media" v-bind="lead.media" />
      </nuxt-link>
      <div class="article-lead__body">
        <span class="article-lead__kicker">{{ $t('listing.latest') }}</span>
        <h2 class="article-lead__title">
          <nuxt-link :to="lead.to">{{ lead.title }}</nuxt-link>
        </h2>
        <p v-if="lead.summary" class="article-lead__summary">
          {{ lead.summary }}
        </p>
        <b-button
          class="article-lead__cta d-none d-lg-inline-block"
          :to="lead.to"
          variant="outline-dark"
          >{{ $t('listing.readArticle') }}</b-button
        >
      </div>
    </article>

    <div class="article-grid">
      <DruxtEntity
        v-for="result of rest"
        :key="result.id"
        mode="card"
        :type="result.type"
        :uuid="result.id"
      />
    </div>
  </div>
</template>

<script>
import { DruxtViewsViewMixin } from 'druxt-views'
import { langMixin } from '~/utils/lang'

export default {
  mixins: [langMixin, DruxtViewsViewMixin],

  computed: {
    lead() {
      const first = (this.results || [])[0]
      if (!first) {
        return null
      }
      const media = ((first.relationships || {}).field_media_image || {}).data
      const body = first.attributes.field_body || {}
      const text = (body.summary || body.processed || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
      return {
        media: media && { type: media.type, uuid: media.id },
        summary:
          text.length > 160
            ? `${text.slice(0, 157).replace(/\s+\S*$/, '')}…`
            : text,
        title: first.attributes.title,
        /* @todo - Implement proper multilingual support */
        to: `${this.prefix}${(first.attributes.path || {}).alias}`,
      }
    },

    rest: ({ results }) => (results || []).slice(1),
  },

  druxt: {
    query: {
      fields: ['field_body', 'field_media_image', 'path', 'title'],
    },
  },
}
</script>
