import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Activity, ActivityInput } from "../backend.d";
import { useActor } from "./useActor";

export function useGetActivities() {
  const { actor, isFetching } = useActor();
  return useQuery<Activity[]>({
    queryKey: ["activities"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActivities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCO2ByCategory() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[string, number]>>({
    queryKey: ["co2ByCategory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCO2ByCategory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMonthlyGoal() {
  const { actor, isFetching } = useActor();
  return useQuery<number>({
    queryKey: ["monthlyGoal"],
    queryFn: async () => {
      if (!actor) return 80;
      return actor.getMonthlyGoal();
    },
    enabled: !!actor && !isFetching,
    placeholderData: 80,
  });
}

export function useAddActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (activity: ActivityInput) => {
      if (!actor) throw new Error("Not logged in");
      return actor.addActivity(activity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      queryClient.invalidateQueries({ queryKey: ["co2ByCategory"] });
    },
  });
}

export function useDeleteActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not logged in");
      return actor.deleteActivity(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      queryClient.invalidateQueries({ queryKey: ["co2ByCategory"] });
    },
  });
}

export function useSetMonthlyGoal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (goal: number) => {
      if (!actor) throw new Error("Not logged in");
      return actor.setMonthlyGoal(goal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monthlyGoal"] });
    },
  });
}
