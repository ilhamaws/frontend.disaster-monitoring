"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as ticketProgressService from "@/services/ticket-progress-service";
import type { Coordinates } from "@/types/common";

export function useTicketProgress(ticketId: string) {
  return useQuery({
    queryKey: ["ticket-progress", ticketId],
    queryFn: () => ticketProgressService.getByTicket(ticketId),
    enabled: !!ticketId,
  });
}

export function useCreateProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      input,
      ticketId,
      userId,
    }: {
      input: {
        progress: number;
        notes: string;
        photos: string[];
        coordinates: Coordinates;
      };
      ticketId: string;
      userId: string;
    }) => ticketProgressService.create(input, ticketId, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["ticket-progress", variables.ticketId],
      });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}
