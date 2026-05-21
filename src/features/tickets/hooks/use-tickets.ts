"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as ticketService from "@/services/ticket-service";
import type { CreateTicketInput } from "@/types/forms";
import type { TicketStatus } from "@/types/enums";

export function useTickets(masterReportId: string) {
  return useQuery({
    queryKey: ["tickets", masterReportId],
    queryFn: () => ticketService.getByMasterReport(masterReportId),
    enabled: !!masterReportId,
  });
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ["tickets", "detail", id],
    queryFn: () => ticketService.getById(id),
    enabled: !!id,
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      input,
      masterReportId,
      createdBy,
    }: {
      input: CreateTicketInput;
      masterReportId: string;
      createdBy: string;
    }) => ticketService.create(input, masterReportId, createdBy),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["tickets", variables.masterReportId],
      });
      queryClient.invalidateQueries({
        queryKey: ["master-reports", variables.masterReportId],
      });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      userId,
      masterReportId,
    }: {
      id: string;
      status: TicketStatus;
      userId: string;
      masterReportId: string;
    }) => ticketService.updateStatus(id, status, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["tickets", variables.masterReportId],
      });
      queryClient.invalidateQueries({
        queryKey: ["tickets", "detail", variables.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["master-reports", variables.masterReportId],
      });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

export function useUpdateTicketAssignee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      assigneeId,
      userId,
      masterReportId,
    }: {
      id: string;
      assigneeId: string;
      userId: string;
      masterReportId: string;
    }) => ticketService.updateAssignee(id, assigneeId, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["tickets", variables.masterReportId],
      });
      queryClient.invalidateQueries({
        queryKey: ["tickets", "detail", variables.id],
      });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}
