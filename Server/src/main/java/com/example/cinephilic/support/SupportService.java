package com.example.cinephilic.support;

import com.example.cinephilic.common.ResourceNotFoundException;
import com.example.cinephilic.support.SupportDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SupportService {

    private final SupportTicketRepository supportTicketRepository;

    @Transactional
    public SupportTicketResponse submitTicket(Long userId, CreateTicketRequest req) {
        SupportTicket saved = supportTicketRepository.save(SupportTicket.builder()
                .userId(userId).name(req.name().trim()).email(req.email().trim().toLowerCase())
                .phone(req.phone().trim()).message(req.message().trim())
                .build());
        return SupportTicketResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<SupportTicketResponse> getAllTickets() {
        return supportTicketRepository.findAllByOrderByCreatedAtDesc().stream().map(SupportTicketResponse::from).toList();
    }

    @Transactional
    public SupportTicketResponse updateTicket(Long id, UpdateTicketRequest req) {
        SupportTicket ticket = supportTicketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Support ticket not found: " + id));
        ticket.setStatus(req.status().trim().toUpperCase());
        if (req.adminNotes() != null) ticket.setAdminNotes(req.adminNotes().trim());
        return SupportTicketResponse.from(supportTicketRepository.save(ticket));
    }
}
