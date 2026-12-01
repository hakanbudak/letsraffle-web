<template>
  <section class="mt-4 rounded-2xl bg-white p-4 shadow-[inset_0_0_0_2px_#f0dfcb]" aria-labelledby="exclusions-title">
    <button
        type="button"
        class="flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left"
        :aria-expanded="open"
        aria-controls="exclusions-body"
        @click="open = !open">
      <span class="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-cranberry-800 text-lg" aria-hidden="true">💑</span>
      <span class="min-w-0 flex-1">
        <strong id="exclusions-title" class="block font-display text-[17px] font-black text-cranberry-800">{{ t("exclusions.title") }}</strong>
        <span class="block text-[13px] font-semibold text-ink-muted">
          {{ pairs.length ? t("exclusions.count", { count: pairs.length }) : t("exclusions.subtitle") }}
        </span>
      </span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b91c1c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="flex-none transition-transform" :class="open ? 'rotate-180' : ''"><path d="m6 9 6 6 6-6" /></svg>
    </button>

    <div v-show="open" id="exclusions-body" class="mt-3">
      <p class="m-0 text-[13px] leading-normal text-ink-muted">{{ t("exclusions.hint") }}</p>

      <ul v-if="pairs.length" class="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
        <li
            v-for="pair in pairs"
            :key="pair.key"
            class="flex items-center gap-1.5 rounded-full bg-[#fdecec] py-1 pl-3 pr-1 text-[13px] font-extrabold text-cranberry-800">
          <span>{{ nameOf(pair.a) }}</span>
          <span aria-hidden="true">✕</span>
          <span>{{ nameOf(pair.b) }}</span>
          <button
              type="button"
              class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-base leading-none text-cranberry-800 hover:bg-white disabled:opacity-50"
              :disabled="disabled || busy"
              :aria-label="t('exclusions.remove', { a: nameOf(pair.a), b: nameOf(pair.b) })"
              @click="$emit('remove', pair.key)">×</button>
        </li>
      </ul>

      <div v-if="!disabled" class="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div class="xm-field !min-h-11 !px-3">
          <select v-model="first" class="!min-h-10 !text-sm" :aria-label="t('exclusions.firstPerson')">
            <option :value="null" disabled>{{ t("exclusions.pick") }}</option>
            <option v-for="p in people" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </div>
        <span class="text-sm font-black text-cranberry-700" aria-hidden="true">✕</span>
        <div class="xm-field !min-h-11 !px-3">
          <select v-model="second" class="!min-h-10 !text-sm" :aria-label="t('exclusions.secondPerson')">
            <option :value="null" disabled>{{ t("exclusions.pick") }}</option>
            <option v-for="p in people" :key="p.id" :value="p.id" :disabled="p.id === first">{{ p.name }}</option>
          </select>
        </div>
      </div>
      <button
          v-if="!disabled"
          type="button"
          class="xm-btn xm-btn-pine xm-btn-sm mt-3 w-full"
          :disabled="!canAdd || busy"
          @click="add">
        {{ t("exclusions.add") }}
      </button>
      <p v-if="people.length < 2 && !disabled" class="mt-2 text-[13px] font-semibold text-ink-muted">{{ t("exclusions.needPeople") }}</p>

      <p v-if="pairs.length && !feasible" class="mt-3 rounded-xl bg-[#fff5e6] px-3 py-2 text-[13px] font-bold leading-normal text-[#8a5a00]" role="status">
        ⚠️ {{ t("exclusions.impossible") }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

export interface ExclusionPerson {
  id: number;
  name: string;
}

export interface ExclusionChip {
  key: string;
  a: number;
  b: number;
}

const props = defineProps<{
  people: ExclusionPerson[];
  pairs: ExclusionChip[];
  feasible: boolean;
  busy?: boolean;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  (e: "add", a: number, b: number): void;
  (e: "remove", key: string): void;
}>();

const { t } = useI18n();
const open = ref(props.pairs.length > 0);
const first = ref<number | null>(null);
const second = ref<number | null>(null);

watch(() => props.pairs.length, (count) => { if (count) open.value = true; });

const names = computed(() => new Map(props.people.map((p) => [p.id, p.name])));
const nameOf = (id: number) => names.value.get(id) ?? "?";

const exists = (a: number, b: number) =>
  props.pairs.some((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));

const canAdd = computed(() =>
  first.value !== null && second.value !== null && first.value !== second.value && !exists(first.value, second.value)
);

const add = () => {
  if (!canAdd.value || first.value === null || second.value === null) return;
  emit("add", first.value, second.value);
  first.value = null;
  second.value = null;
};
</script>
