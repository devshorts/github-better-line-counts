<script lang="ts" vapor>
import OptionsForm from "@/components/OptionsForm.vue";
import useStorageValue from "@/composables/useStorageValue";
import { parseCategoriesConfig } from "@/utils/categories";

const githubPat = useStorageValue(githubPatStorage);
const storedCategories = useStorageValue(categoriesStorage);
const categoriesConfig = computed(() =>
  storedCategories.value == null
    ? undefined
    : parseCategoriesConfig(storedCategories.value),
);
</script>

<template>
  <OptionsForm
    v-if="githubPat != null && categoriesConfig != null"
    :githubPat
    :categoriesConfig
  />
</template>
