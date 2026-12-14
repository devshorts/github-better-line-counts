<script lang="ts" vapor>
import OptionsForm from "@/components/OptionsForm.vue";
import useStorageValue from "@/composables/useStorageValue";

const githubPat = useStorageValue(githubPatStorage);
const categoriesConfig = useStorageValue(categoriesStorage);
</script>

<template>
  <OptionsForm
    v-if="githubPat != null && categoriesConfig != null"
    :githubPat
    :categoriesConfig
  />
</template>
