package com.example.cinephilic.support;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;

public final class SupportDtos {

    private SupportDtos() {}

    public record CreateTicketRequest(@NotBlank String name, @NotBlank @Email String email, @NotBlank String phone, @NotBlank String message) {}

    public record UpdateTicketRequest(@NotBlank String status, String adminNotes) {}

    public record SupportTicketResponse(
            Long id, Long userId, String name, String email, String phone,
            String message, String status, String adminNotes, Instant createdAt, boolean emailSent
    ) {
        public static SupportTicketResponse from(SupportTicket t) {
            return from(t, false);
        }

        public static SupportTicketResponse from(SupportTicket t, boolean emailSent) {
            return new SupportTicketResponse(t.getId(), t.getUserId(), t.getName(), t.getEmail(),
                    t.getPhone(), t.getMessage(), t.getStatus(), t.getAdminNotes(), t.getCreatedAt(), emailSent);
        }
    }
}
