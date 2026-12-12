import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { toast } from "./toast";
import type { AchievementStatus, CoursePath, Leaderboard, Me, SettingsPatch } from "./types";

export const useMe = () => useQuery({ queryKey: ["me"], queryFn: () => api<Me>("/me") });
export const usePath = () => useQuery({ queryKey: ["path"], queryFn: () => api<CoursePath>("/course/path") });
export const useLeaderboard = () => useQuery({ queryKey: ["leaderboard"], queryFn: () => api<Leaderboard>("/leaderboard") });
export const useAchievements = () => useQuery({ queryKey: ["achievements"], queryFn: () => api<AchievementStatus[]>("/achievements") });

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: SettingsPatch) => api<Me>("/me/settings", { method: "PATCH", body: JSON.stringify(patch) }),
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: ["me"] });
      const previous = qc.getQueryData<Me>(["me"]);
      if (previous) qc.setQueryData<Me>(["me"], { ...previous, ...patch });
      return { previous };
    },
    onError: (_e, _patch, ctx) => {
      if (ctx?.previous) qc.setQueryData(["me"], ctx.previous);
      toast.error("Couldn't save your settings");
    },
    onSuccess: (me) => qc.setQueryData(["me"], me), // server response also recomputes goal/week data
  });
}