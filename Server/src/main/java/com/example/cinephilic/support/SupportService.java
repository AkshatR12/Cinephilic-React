package com.example.cinephilic.support;

import com.example.cinephilic.common.ResourceNotFoundException;
import com.example.cinephilic.support.SupportDtos.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SupportService {

    private final SupportTicketRepository supportTicketRepository;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${app.support.recipient-email:deepanshu13442@gmail.com}")
    private String supportRecipientEmail;

    @Transactional
    public SupportTicketResponse submitTicket(Long userId, CreateTicketRequest req) {
        SupportTicket saved = supportTicketRepository.save(SupportTicket.builder()
                .userId(userId).name(req.name().trim()).email(req.email().trim().toLowerCase())
                .phone(req.phone().trim()).message(req.message().trim())
                .build());
        boolean emailSent = sendSupportEmailIfConfigured(saved);
        return SupportTicketResponse.from(saved, emailSent);
    }

    private boolean sendSupportEmailIfConfigured(SupportTicket ticket) {
        if (mailSender == null || mailHost == null || mailHost.isBlank()
                || supportRecipientEmail == null || supportRecipientEmail.isBlank()) {
            return false;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            if (mailUsername != null && !mailUsername.isBlank()) {
                msg.setFrom(mailUsername.trim());
            }
            msg.setTo(supportRecipientEmail.trim());
            msg.setReplyTo(ticket.getEmail());
            msg.setSubject("[Cinephilic Support #" + ticket.getId() + "] Query from " + ticket.getName());
            msg.setText(String.join("\n",
                    "New Cinephilic Support Query",
                    "Ticket ID: #" + ticket.getId(),
                    "Name: " + ticket.getName(),
                    "Email: " + ticket.getEmail(),
                    "Phone: " + ticket.getPhone(),
                    "",
                    "Message:",
                    ticket.getMessage()
            ));
            mailSender.send(msg);
            return true;
        } catch (Exception ex) {
            log.warn("Failed to send support email for ticket #{}: {}", ticket.getId(), ex.getMessage());
            return false;
        }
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
