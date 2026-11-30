package com.example.cinephilic.bookings;

import com.example.cinephilic.bookings.BookingDtos.TicketResponse;
import com.example.cinephilic.common.ResourceNotFoundException;
import com.example.cinephilic.common.UnauthorizedException;
import com.example.cinephilic.movies.Movie;
import com.example.cinephilic.shows.Show;
import com.example.cinephilic.theatres.Theatre;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
@RequiredArgsConstructor
public class TicketService {

    private final BookingRepository bookingRepository;

    @Transactional(readOnly = true)
    public TicketResponse getTicket(String bookingRef, Long requesterId, boolean isAdmin) {
        Booking b = bookingRepository.findByBookingRefWithDetails(bookingRef.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found: " + bookingRef));
        if (!isAdmin && !Objects.equals(b.getUser().getId(), requesterId)) {
            throw new UnauthorizedException("Not authorized to access this ticket");
        }

        Show s = b.getShow();
        Movie m = s.getMovie();
        Theatre t = s.getTheatre();
        List<String> seats = Arrays.stream(b.getSeatsCsv().split(",")).map(String::trim).filter(v -> !v.isEmpty()).toList();
        String qrSvg = generateQrSvg(b.getQrPayload());
        String qrDataUri = "data:image/svg+xml;base64," + Base64.getEncoder().encodeToString(qrSvg.getBytes(StandardCharsets.UTF_8));

        return new TicketResponse(
                b.getBookingRef(),
                b.getBookingStatus(),
                m.getId(),
                m.getTitle(),
                m.getPosterPath(),
                s.getFormat(),
                m.getLanguage(),
                m.getRuntime(),
                t.getName(),
                t.getLocation(),
                s.getScreenName(),
                s.getShowDate(),
                s.getShowTime(),
                seats,
                b.getTicketCount(),
                b.getSubtotal(),
                b.getConvenienceFee(),
                b.getDiscountAmount(),
                b.getPromoCode(),
                b.getFinalAmount(),
                b.getPaymentMethod(),
                b.getUser().getName(),
                b.getUser().getEmail(),
                b.getQrPayload(),
                qrDataUri,
                "/api/v1/bookings/" + b.getBookingRef() + "/ticket/download",
                b.getBookedAt()
        );
    }

    @Transactional(readOnly = true)
    public String renderPrintableTicketHtml(String bookingRef, Long requesterId, boolean isAdmin) {
        TicketResponse t = getTicket(bookingRef, requesterId, isAdmin);
        String seatsText = String.join(", ", t.seats());
        String statusClass = t.status() != null && t.status().toLowerCase().contains("cancelled") ? "cancelled" : "confirmed";
        String qrSvg = generateQrSvg(t.qrPayload());

        return """
                <!doctype html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <title>Cinephilic E-Ticket - %s</title>
                  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
                  <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    body {
                      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
                      background: #080911;
                      color: #0f172a;
                      min-height: 100vh;
                      display: flex;
                      flex-direction: column;
                      align-items: center;
                      justify-content: center;
                      padding: 32px 16px;
                    }
                    .ticket-shell {
                      width: 100%%;
                      max-width: 880px;
                      background: #ffffff;
                      border-radius: 18px;
                      overflow: hidden;
                      box-shadow: 0 26px 65px rgba(0, 0, 0, 0.65);
                    }
                    .top-ribbon {
                      display: flex;
                      justify-content: space-between;
                      align-items: center;
                      gap: 12px;
                      padding: 12px 26px;
                      background: linear-gradient(135deg, #f82e5c 0%%, #d81b48 100%%);
                      color: #ffffff;
                    }
                    .brand { font-family: 'Outfit', sans-serif; font-weight: 800; letter-spacing: 1.6px; font-size: 0.84rem; }
                    .status-pill { padding: 4px 12px; border-radius: 999px; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; }
                    .status-pill.confirmed { background: #ffffff; color: #15803d; }
                    .status-pill.cancelled { background: #fee2e2; color: #b91c1c; }
                    .ticket-body-grid { display: flex; position: relative; }
                    .ticket-left { flex: 2.2; padding: 24px 28px; border-right: 2px dashed #cbd5e1; position: relative; background: #ffffff; }
                    .ticket-right { flex: 1; padding: 24px 20px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; background: #f8fafc; gap: 12px; }
                    .ticket-left::before, .ticket-left::after {
                      content: '';
                      position: absolute;
                      right: -14px;
                      width: 26px;
                      height: 26px;
                      border-radius: 50%%;
                      background: #080911;
                    }
                    .ticket-left::before { top: -13px; }
                    .ticket-left::after { bottom: -13px; }
                    h1 { font-size: 1.8rem; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
                    .meta-sub { color: #64748b; font-size: 0.86rem; margin-bottom: 16px; }
                    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; border-top: 1px dashed #cbd5e1; padding-top: 16px; }
                    .field { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 9px; padding: 9px 12px; }
                    .field label { display: block; font-size: 0.65rem; font-weight: 800; color: #64748b; letter-spacing: 0.9px; text-transform: uppercase; margin-bottom: 3px; }
                    .field p { font-size: 0.9rem; font-weight: 700; color: #0f172a; }
                    .seats-pill { display: inline-block; background: #fff1f2; color: #b91c1c; border: 1px solid #fda4af; padding: 3px 10px; border-radius: 6px; font-weight: 800; }
                    .amt { color: #0f172a; font-size: 1.15rem !important; font-weight: 900 !important; }
                    .qr-box { background: #ffffff; padding: 10px; border-radius: 12px; border: 1px solid #e2e8f0; width: 152px; height: 152px; }
                    .qr-box svg { width: 100%%; height: 100%%; display: block; }
                    .ref { font-family: monospace; font-size: 0.96rem; color: #e11d48; font-weight: 900; letter-spacing: 1px; }
                    .barcode { height: 22px; width: 100%%; background: repeating-linear-gradient(90deg, #0f172a 0 2px, transparent 2px 5px, #0f172a 5px 8px, transparent 8px 11px); }
                    .actions { margin-top: 22px; }
                    .btn-print { background: #ff2a5f; color: #fff; border: none; padding: 11px 24px; border-radius: 999px; font-weight: 700; cursor: pointer; }
                    @media (max-width: 720px) {
                      .ticket-body-grid { flex-direction: column; }
                      .ticket-left { border-right: none; border-bottom: 2px dashed #cbd5e1; }
                      .ticket-left::before, .ticket-left::after { display: none; }
                    }
                    @media print {
                      body { background: #ffffff !important; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                      .ticket-shell { box-shadow: none; border: 1px solid #cbd5e1; }
                      .ticket-left::before, .ticket-left::after { background: #ffffff; border: 1px solid #cbd5e1; }
                      .actions { display: none; }
                    }
                  </style>
                </head>
                <body>
                  <div class="ticket-shell">
                    <div class="top-ribbon">
                      <span class="brand">&#9733; CINEPHILIC M-TICKET</span>
                      <span class="status-pill %s">%s</span>
                    </div>
                    <div class="ticket-body-grid">
                      <div class="ticket-left">
                        <h1>%s</h1>
                        <p class="meta-sub">%s &bull; %s</p>
                        <div class="grid">
                          <div class="field"><label>Date &amp; Showtime</label><p>%s &bull; %s</p></div>
                          <div class="field"><label>Reserved Seats</label><p><span class="seats-pill">%s</span></p></div>
                          <div class="field"><label>Screen &amp; Format</label><p>%s &bull; %s</p></div>
                          <div class="field"><label>Total Paid (%s)</label><p class="amt">&#8377;%d</p></div>
                          <div class="field"><label>Booked By</label><p>%s</p></div>
                          <div class="field"><label>Tickets</label><p>%d Seat(s)</p></div>
                        </div>
                      </div>
                      <div class="ticket-right">
                        <div>
                          <div style="font-size:0.65rem;font-weight:800;letter-spacing:1.4px;color:#64748b;margin-bottom:3px;">GATE ENTRY STUB</div>
                          <div class="ref">%s</div>
                        </div>
                        <div class="qr-box">%s</div>
                        <div style="font-size:0.68rem;color:#475569;font-weight:800;letter-spacing:1px;">SCAN AT CINEMA ENTRANCE</div>
                        <div class="barcode" aria-hidden="true"></div>
                      </div>
                    </div>
                  </div>
                  <div class="actions">
                    <button class="btn-print" onclick="window.print()">Print / Save as PDF</button>
                  </div>
                </body>
                </html>
                """.formatted(
                esc(t.bookingRef()), statusClass, esc(t.status()), esc(t.movieTitle()),
                esc(t.theatreName()), esc(t.theatreLocation()),
                esc(String.valueOf(t.bookingDate())), esc(t.showTime()),
                esc(seatsText), esc(t.screenName()), esc(t.movieFormat()),
                esc(t.paymentMethod()), t.finalAmount(),
                esc(t.passengerName()), t.ticketCount(),
                esc(t.bookingRef()), qrSvg
        );
    }

    public String generateQrSvg(String payload) {
        try {
            Map<EncodeHintType, Object> hints = Map.of(
                    EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M,
                    EncodeHintType.MARGIN, 1
            );
            BitMatrix matrix = new QRCodeWriter().encode(payload, BarcodeFormat.QR_CODE, 220, 220, hints);
            int w = matrix.getWidth();
            int h = matrix.getHeight();
            StringBuilder sb = new StringBuilder();
            sb.append("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 ").append(w).append(" ").append(h).append("\" shape-rendering=\"crispEdges\">");
            sb.append("<rect width=\"100%\" height=\"100%\" fill=\"#ffffff\"/>");
            sb.append("<path d=\"");
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    if (matrix.get(x, y)) {
                        sb.append("M").append(x).append(",").append(y).append("h1v1h-1z");
                    }
                }
            }
            sb.append("\" fill=\"#080911\"/></svg>");
            return sb.toString();
        } catch (Exception ex) {
            return "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#fff\"/><text x=\"10\" y=\"55\" font-size=\"10\" fill=\"#080911\">" + esc(payload) + "</text></svg>";
        }
    }

    private String esc(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }
}
