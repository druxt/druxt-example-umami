<template>
  <b-navbar-nav><slot /></b-navbar-nav>
</template>

<script>
import { DruxtMenuMixin } from 'druxt-menu'

export default {
  mixins: [DruxtMenuMixin],
}
</script>
