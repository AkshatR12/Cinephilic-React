package com.example.cinephilic.support;

import com.example.cinephilic.support.SupportDtos.CreateTicketRequest;
import com.example.cinephilic.support.SupportDtos.SupportTicketResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SupportServiceTest {

    @Mock
    private SupportTicketRepository supportTicketRepository;

    @Mock
    private JavaMailSender mailSender;

    @InjectMocks
    private SupportService supportService;

    @Test
    void submitTicketSavesWithoutEmailWhenSmtpNotConfigured() {
        when(supportTicketRepository.save(any(SupportTicket.class))).thenAnswer(inv -> {
            SupportTicket t = inv.getArgument(0);
            t.setId(42L);
            return t;
        });
        ReflectionTestUtils.setField(supportService, "mailHost", "");
        ReflectionTestUtils.setField(supportService, "supportRecipientEmail", "deepanshu13442@gmail.com");

        SupportTicketResponse res = supportService.submitTicket(
                1L,
                new CreateTicketRequest("Akshat Rajput", "Akshat@Example.com", "+91 98765 43210", "Need wheelchair seating")
        );

        assertEquals(42L, res.id());
        assertEquals("akshat@example.com", res.email());
        assertFalse(res.emailSent());
        verifyNoInteractions(mailSender);
    }

    @Test
    void submitTicketSendsEmailToRecipientWhenSmtpConfigured() {
        when(supportTicketRepository.save(any(SupportTicket.class))).thenAnswer(inv -> {
            SupportTicket t = inv.getArgument(0);
            t.setId(77L);
            return t;
        });
        ReflectionTestUtils.setField(supportService, "mailSender", mailSender);
        ReflectionTestUtils.setField(supportService, "mailHost", "smtp.gmail.com");
        ReflectionTestUtils.setField(supportService, "mailUsername", "noreply@cinephilic.com");
        ReflectionTestUtils.setField(supportService, "supportRecipientEmail", "deepanshu13442@gmail.com");

        SupportTicketResponse res = supportService.submitTicket(
                null,
                new CreateTicketRequest("Akshat Rajput", "akshat@example.com", "+91 98765 43210", "Group booking inquiry")
        );

        assertTrue(res.emailSent());
        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(captor.capture());
        SimpleMailMessage sent = captor.getValue();
        assertEquals("deepanshu13442@gmail.com", sent.getTo()[0]);
        assertEquals("akshat@example.com", sent.getReplyTo());
        assertTrue(sent.getSubject().contains("#77"));
        assertTrue(sent.getText().contains("Group booking inquiry"));
    }
}
