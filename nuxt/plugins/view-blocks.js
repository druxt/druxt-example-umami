import Vue from 'vue'

/**
 * Keeps a view block's saved data its own.
 *
 * `nuxt generate` saves what each component fetched, under a number: the
 * first view block, the second. The header and footer stay in place from page
 * to page, so a block made on the way back to a page counts from the wrong
 * place, takes another view's id and shows nothing. A key with the block's own
 * id can't be mistaken for another's. It has the form
 * that Druxt's other components use.
 *
 * Needed for druxt-views 0.24.0. Remove it once Druxt's block has a fetchKey.
 */
export default () => {
  const block = Vue.component('DruxtBlockViewsBlock')
  if (!block || block.options.fetchKey) return
  block.options.fetchKey = function (getCounter) {
    const key = ['DruxtBlockViewsBlock', (this.settings || {}).id].join(':')
    return [key, getCounter(key)].join(':')
  }
}
