<script lang="ts" vapor>
import {
  CATEGORY_COLORS,
  isCategoryColor,
  type CategoryColor,
} from "@/utils/categories";

const color = defineModel<CategoryColor>("color", { required: true });

function onChange(value: string) {
  if (isCategoryColor(value)) color.value = value;
}

const { t } = i18n;
const labels: Record<CategoryColor, string> = {
  blue: t("options.categories.colors.blue"),
  orange: t("options.categories.colors.orange"),
  gray: t("options.categories.colors.gray"),
  purple: t("options.categories.colors.purple"),
  green: t("options.categories.colors.green"),
  pink: t("options.categories.colors.pink"),
  red: t("options.categories.colors.red"),
  yellow: t("options.categories.colors.yellow"),
};
</script>

<template>
  <label class="col gap-1">
    <span class="text-sm font-medium">{{ t("options.categories.color") }}</span>
    <select
      class="input field color-select"
      @change="onChange(($event.target as HTMLSelectElement).value)"
    >
      <option
        v-for="option in CATEGORY_COLORS"
        :key="option"
        :value="option"
        :selected="option === color"
      >
        {{ labels[option] }}
      </option>
    </select>
  </label>
</template>

<style scoped>
.color-select {
  width: 7rem;
}
</style>
