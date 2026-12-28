<template>
  <article class="recipe-page">
    <!-- The photograph leads at every width. At lg the title sits on it. -->
    <div class="recipe-hero bleed">
      <div
        class="node-hero node-hero--recipe"
        :class="{ 'v-diff-swapped': fieldDiff('field_media_image') }"
      >
        <slot name="field_media_image" />
        <AppDraftSwap
          :entity="draftEntity"
          :field="fieldDiff('field_media_image')"
          name="field_media_image"
        />
      </div>
      <div class="recipe-hero__scrim" />
      <b-container class="node-head recipe-hero__head">
        <DruxtBreadcrumb />
        <h1
          :key="babelText('title')"
          v-diff="babelDiff('title')"
          class="node-head__title"
          v-bind="babelSection('title')"
          v-text="babelText('title')"
        />
        <div class="node-head__summary field--field-summary">
          <slot name="field_summary" />
        </div>
      </b-container>
    </div>

    <dl class="stat-grid bleed">
      <div v-for="stat of stats" :key="stat.label" class="stat-grid__cell">
        <dt class="stat-grid__label">{{ stat.label }}</dt>
        <dd class="stat-grid__value">{{ stat.value }}</dd>
      </div>
    </dl>

    <!-- Ingredients first, then the method; side by side from md. -->
    <div class="recipe-body">
      <!-- Each section is a Babelfish section with its heading, which is the
           site's own string for the field Drupal holds. -->
      <section
        class="recipe-ingredients"
        v-bind="babelSection('field_ingredients')"
      >
        <h2 class="recipe-body__heading">
          {{ babelT('field_ingredients', 'recipe.ingredients') }}
        </h2>
        <slot name="field_ingredients" />
      </section>

      <section
        class="recipe-method"
        v-bind="babelSection('field_recipe_instruction')"
      >
        <h2 class="recipe-body__heading">
          {{ babelT('field_recipe_instruction', 'recipe.method') }}
        </h2>
        <slot name="field_recipe_instruction" />

        <div class="recipe-tags">
          <slot name="field_recipe_category" />
          <slot name="field_tags" />
        </div>
      </section>
    </div>

    <!-- The learning layer follows the recipe: the view modes on one side,
         the request and the note on the other from lg. Editing is the
         page's Edit tab. -->
    <div class="learn-grid">
      <AppViewModeSwitcher
        :modes="['card', 'teaser']"
        :type="entity.type"
        :uuid="entity.id"
      />

      <div class="learn-grid__aside">
        <DruxtExampleNote
          :title="$t('note.recipeTitle')"
          :cta="$t('note.recipeCta')"
          file="components/druxt/entity/node/recipe/Full.vue"
          href="https://druxtjs.org/modules/entity"
          :path="jsonApiPath"
        >
          <template #body>
            <i18n path="note.recipeBody" tag="span">
              <template #mode><em>full</em></template>
            </i18n>
          </template>
          <template #sample><AppCodeSample :code="code" /></template>
        </DruxtExampleNote>
      </div>
    </div>
  </article>
</template>

<script>
import { diffable } from '@druxt-contrib/diff'
import { DruxtEntityMixin } from 'druxt-entity'
import { babelEntity } from '~/mixins/babel'
import { langMixin } from '~/utils/lang'

export default {
  mixins: [langMixin, DruxtEntityMixin, diffable, babelEntity],

  computed: {
    /** This entity as the draft helpers name it. */
    draftEntity() {
      return { type: this.entity.type, id: this.entity.id, langcode: this.lang }
    },

    stats() {
      const a = this.entity.attributes
      const level = a.field_difficulty || ''
      const minutes = (n) => (n || n === 0 ? this.$t('recipe.min', { n }) : '')
      // A recipe without a value shows no stat rather than "undefined min".
      return [
        {
          label: this.$t('recipe.prep'),
          value: minutes(a.field_preparation_time),
        },
        {
          label: this.$t('recipe.cook'),
          value: minutes(a.field_cooking_time),
        },
        { label: this.$t('recipe.serves'), value: a.field_number_of_servings },
        {
          label: this.$t('recipe.difficulty'),
          value: level && this.$t(`listing.${level}`),
        },
      ].filter(({ value }) => value || value === 0)
    },

    jsonApiPath: ({ entity, prefix }) =>
      `${prefix}/jsonapi/node/recipe/${entity.id}?include=field_media_image.field_media_image`,

    code: () =>
      [
        '<span class="druxt-example-code--tag">&lt;DruxtEntity</span>',
        '  <span class="druxt-example-code--attribute">type</span>=<span class="druxt-example-code--string">"node--recipe"</span>',
        '  <span class="druxt-example-code--attribute">mode</span>=<span class="druxt-example-code--string">"full"</span>',
        '  <span class="druxt-example-code--attribute">:uuid</span>=<span class="druxt-example-code--string">"uuid"</span>',
        '<span class="druxt-example-code--tag">/&gt;</span>',
      ].join('\n'),
  },

  // The display carries no title: the page title block does, and this
  // template draws its own.
  druxt: {
    query: {
      fields: ['title'],
    },
  },
}
</script>
