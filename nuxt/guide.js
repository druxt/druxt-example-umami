/* cspell:disable */
/**
 * "Try it", in the bar: small changes to make in this repository, each one to
 * see on the page. Every step works on the recorded Drupal that `yarn dev`
 * starts. The words are in both of the site's languages.
 */
export default [
  {
    title: {
      en: 'Put the quickest recipes first',
      es: 'Pon primero las recetas más rápidas',
    },
    body: {
      en: 'Drupal sends every recipe once, and this file sorts them in the browser. Swap the line marked - for the line marked +, and save. The page starts with the quickest recipe.',
      es: 'Drupal envía todas las recetas una vez y este archivo las ordena en el navegador. Cambia la línea marcada con - por la línea marcada con + y guarda. La página empieza por la receta más rápida.',
    },
    file: 'components/druxt/view/recipes/Page1.vue',
    find: "sort: 'title',",
    change: "sort: 'time',",
    to: { en: '/en/recipes', es: '/es/recipes' },
    go: { en: 'Go to the recipes', es: 'Ir a las recetas' },
    spotlight: '.recipe-filters__row',
  },
  {
    title: {
      en: 'Change every teaser at once',
      es: 'Cambia todos los avances a la vez',
    },
    body: {
      en: 'One file draws every teaser, the big pictures with their title on them. This change puts a clock before the time on each one.',
      es: 'Un solo archivo dibuja todos los avances, las fotos grandes con el título encima. Este cambio pone un reloj delante del tiempo en cada uno.',
    },
    file: 'components/druxt/entity/Teaser.vue',
    find: '<span v-if="meta" class="teaser__meta">{{ meta }}</span>',
    change: '<span v-if="meta" class="teaser__meta">⏱ {{ meta }}</span>',
    to: { en: '/en', es: '/es' },
    go: { en: 'Go to the front page', es: 'Ir a la portada' },
    spotlight: '.teaser',
  },
  {
    title: {
      en: 'Give the magazine another colour',
      es: 'Dale otro color a la revista',
    },
    body: {
      en: 'Links, buttons and labels share one colour. Change it here and they all follow, with no reload.',
      es: 'Los enlaces, los botones y las etiquetas comparten un color. Cámbialo aquí y todos lo siguen, sin recargar la página.',
    },
    file: 'assets/scss/theme.scss',
    find: '$spice: #7d4a1a;',
    change: '$spice: #1f5f3a;',
    to: { en: '/en', es: '/es' },
    go: { en: 'Go to the front page', es: 'Ir a la portada' },
    spotlight: '.band__label',
  },
  {
    title: {
      en: 'Change a word in Spanish',
      es: 'Cambia una palabra en español',
    },
    body: {
      en: "Drupal sends its own words in both languages. The site's words are in a file for each language. Change this one, save it, and press ES at the top of the page, or in the menu on a phone. The label above the first cards has your words.",
      es: 'Drupal envía sus palabras en los dos idiomas. Las del sitio están en un archivo por idioma. Cambia esta, guarda y compárala con el inglés: pulsa EN arriba en la página, o en el menú si usas un teléfono. Es la etiqueta sobre las primeras tarjetas.',
    },
    file: 'locales/es.js',
    find: "thisWeek: 'Esta semana',",
    change: "thisWeek: 'Recién hecho',",
    to: { en: '/en', es: '/es' },
    go: { en: 'Go to the front page', es: 'Ir a la portada' },
    // The switch itself, or the button of the phone menu that has it.
    spotlight: '.masthead__lang, .masthead__toggle',
  },
  {
    title: {
      en: 'Cook for twice as many',
      es: 'Cocina para el doble',
    },
    body: {
      en: "A field from Drupal is a value your page can work with. This file draws every recipe's own page. Double the servings here, and only the page changes: Drupal keeps its number.",
      es: 'Un campo de Drupal es un valor con el que tu página puede trabajar. Este archivo dibuja la página de cada receta. Duplica aquí las raciones y solo cambia la página: Drupal conserva su número.',
    },
    file: 'components/druxt/entity/node/recipe/Full.vue',
    find: "{ label: this.$t('recipe.serves'), value: a.field_number_of_servings },",
    change:
      "{ label: this.$t('recipe.serves'), value: a.field_number_of_servings * 2 },",
    to: {
      en: '/en/recipes/crema-catalana',
      es: '/es/recipes/crema-catalana',
    },
    go: { en: 'Go to a recipe', es: 'Ir a una receta' },
    spotlight: '.stat-grid',
  },
]
