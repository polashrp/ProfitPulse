import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type InsertMoodLog } from "@shared/schema";

export function useMoodLogs() {
  return useQuery({
    queryKey: [api.moodLogs.list.path],
    queryFn: async () => {
      const res = await fetch(api.moodLogs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch mood logs");
      return api.moodLogs.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateMoodLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertMoodLog) => {
      const res = await fetch(api.moodLogs.create.path, {
        method: api.moodLogs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to log mood");
      return api.moodLogs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.moodLogs.list.path] });
    },
  });
}
