package com.example.cinephilic.support;

import com.example.cinephilic.auth.UserPrincipal;
import com.example.cinephilic.common.ApiResponse;
import com.example.cinephilic.support.SupportDtos.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class SupportController {

    private final SupportService supportService;

    @PostMapping("/support/tickets")
    public ResponseEntity<ApiResponse<SupportTicketResponse>> submit(
            @Valid @RequestBody CreateTicketRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Long userId = principal != null ? principal.getId() : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Support ticket submitted", supportService.submitTicket(userId, request)));
    }

    @GetMapping("/admin/support/tickets")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<SupportTicketResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("Support tickets fetched", supportService.getAllTickets()));
    }

    @PatchMapping("/admin/support/tickets/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<SupportTicketResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTicketRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Support ticket updated", supportService.updateTicket(id, request)));
    }
}
