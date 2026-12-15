<script lang="ts" vapor>
import TokenPref from "./TokenPref.vue";
import CategoriesPref from "./CategoriesPref.vue";
import { categoriesStorage, githubPatStorage } from "@/utils/storage";
import type { CategoriesConfig } from "@/utils/categories";
import isDeepEqual from "fast-deep-equal";

const props = defineProps<{
  githubPat: string;
  categoriesConfig: CategoriesConfig;
}>();

const githubPat = ref(props.githubPat);
const categoriesConfig = ref(props.categoriesConfig);

const reset = () => {
  githubPat.value = props.githubPat;
  categoriesConfig.value = props.categoriesConfig;
};
const save = async () => {
  await githubPatStorage.setValue(githubPat.value);
  // Only write categories the user edited, so saving the token never replaces stored categories
  // that failed to parse and are shown as defaults.
  if (
    !isDeepEqual(toRaw(categoriesConfig.value), toRaw(props.categoriesConfig))
  )
    await categoriesStorage.setValue(
      JSON.parse(JSON.stringify(categoriesConfig.value)) as CategoriesConfig,
    );
};

const hasChanges = computed(
  () =>
    !isDeepEqual(toRaw(githubPat.value), toRaw(props.githubPat)) ||
    !isDeepEqual(toRaw(categoriesConfig.value), toRaw(props.categoriesConfig)),
);

const { t } = i18n;
</script>

<template>
  <form @submit.prevent="save">
    <!-- Settings -->
    <div class="scroll-wrapper">
      <div class="col gap-8 p-4">
        <TokenPref v-model:github-pat="githubPat" />
        <CategoriesPref v-model:categories-config="categoriesConfig" />
      </div>
    </div>

    <!-- Buttons -->
    <div class="row gap-4 p-4 shrink-0">
      <button class="btn" type="submit" :disabled="!hasChanges">
        {{ t("saveChanges") }}
      </button>
      <button
        class="btn neutral"
        type="button"
        :disabled="!hasChanges"
        @click="reset"
      >
        {{ t("discard") }}
      </button>
    </div>
  </form>
</template>
