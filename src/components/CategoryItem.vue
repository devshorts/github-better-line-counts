<script lang="ts" vapor>
import type { CategoryDefinition } from "@/utils/categories";
import ColorSelect from "./ColorSelect.vue";

const category = defineModel<CategoryDefinition>("category", {
  required: true,
});

defineProps<{
  canMoveUp: boolean;
  canMoveDown: boolean;
}>();

const emits = defineEmits<{
  (event: "moveUp"): void;
  (event: "moveDown"): void;
  (event: "remove"): void;
}>();

function update(patch: Partial<CategoryDefinition>) {
  category.value = { ...category.value, ...patch };
}

const { t } = i18n;
</script>

<template>
  <div class="category col gap-4 p-4">
    <div class="row gap-4">
      <label class="col gap-1 flex-1">
        <span class="text-sm font-medium">{{
          t("options.categories.name")
        }}</span>
        <input
          class="input field"
          :value="category.name"
          @input="update({ name: ($event.target as HTMLInputElement).value })"
        />
      </label>
      <ColorSelect
        :color="category.color"
        @update:color="(color) => update({ color })"
      />
    </div>

    <label class="col gap-1">
      <span class="text-sm font-medium">{{
        t("options.categories.patterns")
      }}</span>
      <textarea
        class="input field font-mono"
        :placeholder="t('options.categories.patternsPlaceholder')"
        :value="category.patterns"
        @input="
          update({ patterns: ($event.target as HTMLTextAreaElement).value })
        "
      />
    </label>

    <label class="row gap-2 items-center">
      <input
        class="size-4"
        type="checkbox"
        :checked="category.matchLinguistGenerated"
        @change="
          update({
            matchLinguistGenerated: ($event.target as HTMLInputElement).checked,
          })
        "
      />
      <span class="flex-1 text-sm">{{
        t("options.categories.matchLinguistGenerated")
      }}</span>
    </label>

    <div class="row gap-2">
      <button
        class="btn neutral"
        type="button"
        :disabled="!canMoveUp"
        @click="emits('moveUp')"
      >
        {{ t("options.categories.moveUp") }}
      </button>
      <button
        class="btn neutral"
        type="button"
        :disabled="!canMoveDown"
        @click="emits('moveDown')"
      >
        {{ t("options.categories.moveDown") }}
      </button>
      <button class="btn red ml-auto" type="button" @click="emits('remove')">
        {{ t("options.categories.remove") }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.category {
  border: 1px solid var(--c-neutral);
  border-radius: calc(2 * var(--spacing));
}
.ml-auto {
  margin-left: auto;
}
textarea {
  resize: vertical;
  min-height: 7rem;
}
</style>
