<template>
  <b-button variant="primary" @click="$parent.$emit('submit')">
    {{ $t('contact.send') }}
  </b-button>
</template>
