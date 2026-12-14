<script lang="ts" vapor>
import {
  createCategory,
  toCategoryId,
  type CategoriesConfig,
  type CategoryDefinition,
  type FallbackCategory,
} from "@/utils/categories";
import CategoryItem from "./CategoryItem.vue";
import ColorSelect from "./ColorSelect.vue";

const config = defineModel<CategoriesConfig>("categoriesConfig", {
  required: true,
});

function setCategories(categories: CategoryDefinition[]) {
  config.value = { ...config.value, categories };
}

function replaceAt(index: number, category: CategoryDefinition) {
  setCategories(
    config.value.categories.map((existing, i) =>
      i === index ? category : existing,
    ),
  );
}

function move(index: number, offset: -1 | 1) {
  const target = index + offset;
  const categories = config.value.categories.map((category, i) => {
    if (i === index) return config.value.categories[target] ?? category;
    if (i === target) return config.value.categories[index] ?? category;
    return category;
  });
  setCategories(categories);
}

function removeAt(index: number) {
  setCategories(config.value.categories.filter((_, i) => i !== index));
}

function add() {
  const existing = config.value.categories;
  setCategories([
    ...existing,
    createCategory(toCategoryId(crypto.randomUUID()), existing),
  ]);
}

function updateFallback(patch: Partial<FallbackCategory>) {
  config.value = {
    ...config.value,
    fallback: { ...config.value.fallback, ...patch },
  };
}

const { t } = i18n;
</script>

<template>
  <div class="col gap-4">
    <div class="col gap-2">
      <p class="setting-title">{{ t("options.categories.title") }}</p>
      <p>
        {{ t("options.categories.description1") }}
        <a
          class="link"
          href="https://github.com/isaacs/minimatch#features"
          target="_blank"
          >{{ t("options.categories.description2") }}</a
        >
        {{ t("options.categories.description3") }}
      </p>
    </div>

    <div class="fallback col gap-4 p-4">
      <div class="col gap-1">
        <p class="font-bold">{{ t("options.categories.fallbackTitle") }}</p>
        <p class="text-sm">{{ t("options.categories.fallbackDescription") }}</p>
      </div>
      <div class="row gap-4">
        <label class="col gap-1 flex-1">
          <span class="text-sm font-medium">{{
            t("options.categories.name")
          }}</span>
          <input
            class="input field"
            :value="config.fallback.name"
            @input="
              updateFallback({
                name: ($event.target as HTMLInputElement).value,
              })
            "
          />
        </label>
        <ColorSelect
          :color="config.fallback.color"
          @update:color="(color) => updateFallback({ color })"
        />
      </div>
    </div>

    <CategoryItem
      v-for="(category, index) in config.categories"
      :key="category.id"
      :category="category"
      :can-move-up="index > 0"
      :can-move-down="index < config.categories.length - 1"
      @update:category="(next) => replaceAt(index, next)"
      @move-up="move(index, -1)"
      @move-down="move(index, 1)"
      @remove="removeAt(index)"
    />

    <div>
      <button class="btn neutral" type="button" @click="add">
        {{ t("options.categories.add") }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.fallback {
  border: 1px dashed var(--c-neutral);
  border-radius: calc(2 * var(--spacing));
}
</style>
