<script lang="ts" vapor>
import type { CategoryColor } from "@/utils/categories";
import ColorSelect from "./ColorSelect.vue";

const name = defineModel<string>("name", { required: true });
const color = defineModel<CategoryColor>("color", { required: true });

const { t } = i18n;
</script>

<template>
  <div class="row gap-4">
    <label class="col gap-1 flex-1">
      <span class="text-sm font-medium">{{
        t("options.categories.name")
      }}</span>
      <input class="input field" v-model="name" />
    </label>
    <ColorSelect v-model:color="color" />
  </div>
</template>
