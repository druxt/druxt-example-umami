<template>
  <!-- A few lines of a template, in a note's `sample` slot. `code` is markup
       for the example tools to style, such as `druxt-example-code--tag`. -->
  <!-- eslint-disable-next-line vue/no-v-html -->
  <pre><code v-html="code" /></pre>
</template>

<script>
export default {
  props: {
    code: { type: String, required: true },
  },
}
</script>
