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
                  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Playfair+Display:wght@700;800&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
                  <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    body {
                      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
                      background: radial-gradient(circle at top, #171c33 0%%, #080911 75%%);
                      color: #f8fafc;
                      min-height: 100vh;
                      display: flex;
                      flex-direction: column;
                      align-items: center;
                      justify-content: center;
                      padding: 32px 16px;
                    }
                    .ticket-shell {
                      width: 100%%;
                      max-width: 860px;
                      background: linear-gradient(145deg, #151a2e 0%%, #0c0f1c 100%%);
                      border: 1px solid rgba(255, 42, 95, 0.35);
                      border-radius: 24px;
                      display: flex;
                      position: relative;
                      overflow: hidden;
                      box-shadow: 0 30px 70px rgba(0, 0, 0, 0.75), 0 0 35px rgba(255, 42, 95, 0.18);
                    }
                    .ticket-left { flex: 2.2; padding: 28px 30px; border-right: 2px dashed rgba(255, 255, 255, 0.16); position: relative; }
                    .ticket-right { flex: 1; padding: 28px 24px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; background: rgba(8, 9, 17, 0.45); }
                    .top-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; gap: 10px; flex-wrap: wrap; }
                    .brand { font-family: 'Outfit', sans-serif; font-weight: 800; letter-spacing: 2px; color: #ff2a5f; font-size: 0.95rem; }
                    .status-pill { padding: 4px 12px; border-radius: 999px; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; }
                    .status-pill.confirmed { background: rgba(34, 197, 94, 0.16); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.4); }
                    .status-pill.cancelled { background: rgba(255, 42, 95, 0.18); color: #fda4af; border: 1px solid rgba(255, 42, 95, 0.45); }
                    h1 { font-family: 'Playfair Display', Georgia, serif; font-size: 2rem; color: #ffffff; margin-bottom: 6px; }
                    .meta-sub { color: #94a3b8; font-size: 0.88rem; margin-bottom: 18px; }
                    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; border-top: 1px solid rgba(255,255,255,0.09); padding-top: 16px; }
                    .field label { display: block; font-size: 0.68rem; font-weight: 800; color: #94a3b8; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 4px; }
                    .field p { font-size: 0.95rem; font-weight: 700; color: #f8fafc; }
                    .seats-pill { display: inline-block; background: #ff2a5f; color: #fff; padding: 4px 12px; border-radius: 8px; font-weight: 800; }
                    .gold { color: #ffc107 !important; }
                    .qr-box { background: #ffffff; padding: 10px; border-radius: 14px; width: 156px; height: 156px; margin: 14px 0; }
                    .qr-box svg { width: 100%%; height: 100%%; display: block; }
                    .ref { font-family: monospace; font-size: 0.82rem; color: #ffc107; font-weight: 800; letter-spacing: 1px; }
                    .actions { margin-top: 22px; }
                    .btn-print { background: #ff2a5f; color: #fff; border: none; padding: 11px 24px; border-radius: 999px; font-weight: 700; cursor: pointer; }
                    @media (max-width: 720px) {
                      .ticket-shell { flex-direction: column; }
                      .ticket-left { border-right: none; border-bottom: 2px dashed rgba(255,255,255,0.16); }
                    }
                    @media print {
                      body { background: #080911 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                      .actions { display: none; }
                    }
                  </style>
                </head>
                <body>
                  <div class="ticket-shell">
                    <div class="ticket-left">
                      <div class="top-row">
                        <span class="brand">CINEPHILIC &bull; VIP ADMIT PASS</span>
                        <span class="status-pill %s">%s</span>
                      </div>
                      <h1>%s</h1>
                      <p class="meta-sub">%s &bull; %s</p>
                      <div class="grid">
                        <div class="field"><label>Date &amp; Showtime</label><p>%s &bull; %s</p></div>
                        <div class="field"><label>Reserved Seats</label><p><span class="seats-pill">%s</span></p></div>
                        <div class="field"><label>Auditorium &amp; Format</label><p>%s &bull; %s</p></div>
                        <div class="field"><label>Total Paid (%s)</label><p class="gold">&#8377;%d</p></div>
                        <div class="field"><label>Guest Name</label><p>%s</p></div>
                        <div class="field"><label>Tickets</label><p>%d Seat(s)</p></div>
                      </div>
                    </div>
                    <div class="ticket-right">
                      <div>
                        <div class="brand" style="margin-bottom:6px;">GATE E-TICKET</div>
                        <div class="ref">REF: %s</div>
                      </div>
                      <div class="qr-box">%s</div>
                      <div style="font-size:0.75rem;color:#94a3b8;font-weight:700;letter-spacing:1px;">SCAN AT CINEMA ENTRANCE</div>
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
