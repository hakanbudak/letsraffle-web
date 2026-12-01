import { ref } from "vue";
import { useI18n } from "vue-i18n";
import confetti from "canvas-confetti";
import api from "@/services/api";
import type { Participant } from "@/components/draw/types";
import type { Ref } from "vue";
import { pairsWithin, type ExclusionPair } from "@/utils/exclusions";

interface Options {
  participants: Ref<Participant[]>;
  requireAddress: Ref<boolean>;
  requirePhone: Ref<boolean>;
  /** Pairs of participant ids (local ids) who must not draw each other. */
  exclusions?: Ref<ExclusionPair[]>;
}

export function useManualCreate(options: Options) {
  const { t, locale } = useI18n();
  const isCreatingEvent = ref<boolean>(false);
  const showSuccessModal = ref<boolean>(false);
  const isDrawCompleted = ref<boolean>(false);

  const handleCreateEvent = async () => {
    if (!options.participants.value.length) {
      return;
    }

    if (options.participants.value.length < 3) {
      return;
    }

    isCreatingEvent.value = true;
    try {
      const people = options.participants.value;
      const index = new Map(people.map((p, i) => [p.id, i]));
      const exclusions = pairsWithin(people.map((p) => p.id), options.exclusions?.value ?? [])
        .map(([a, b]) => [index.get(a), index.get(b)]);
      const payload = {
        exclusions,
        addressRequired: options.requireAddress.value,
        phoneNumberRequired: options.requirePhone.value,
        language: locale.value,
        participants: options.participants.value.map((p) => ({
          firstName: p.firstName,
          lastName: p.lastName,
          email: p.email,
          address: p.address || "",
          phone: p.phone || "",
        })),
      };

      const { data } = await api.post("/api/v1/draws/manual", payload);

      if (data && (data.success || data.drawId || data.id)) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#EF4444", "#10B981", "#3B82F6", "#F59E0B", "#8B5CF6"],
        });

        isDrawCompleted.value = true;
        showSuccessModal.value = true;
      } else {
        throw new Error("Unexpected response format");
      }
    } catch (error) {
      console.error("Çekiliş oluşturulurken hata:", error);
    } finally {
      isCreatingEvent.value = false;
    }
  };

  const resetDraw = () => {
    isDrawCompleted.value = false;
    options.participants.value = [];
    if (options.exclusions) options.exclusions.value = [];
  };

  return {
    isCreatingEvent,
    showSuccessModal,
    isDrawCompleted,
    handleCreateEvent,
    resetDraw,
  };
}

