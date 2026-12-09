const ticketFaq = {
  q: 'How do I enter the cinema using my booking?',
  a: 'Upon booking confirmation, you will receive a digital E-Ticket with a unique reference number and a scannable QR code. Simply show this QR code on your mobile device at the cinema entrance turnstiles.',
};

const refundFaq = {
  q: 'Can I cancel my tickets and get a refund?',
  a: 'Yes! Tickets can be cancelled up to 2 hours before showtime directly from your "My Bookings" profile page. A 100% refund is credited back to your original payment method within 24 hours.',
};

const paymentFaq = {
  q: 'What payment methods are supported?',
  a: 'We support all major Credit and Debit Cards (Visa, MasterCard, RuPay), UPI Instant Payments (Google Pay, PhonePe, Paytm), and Netbanking across all top banks.',
};

const cinemaFaq = {
  q: 'Are 3D glasses included in the ticket price?',
  a: 'For all IMAX 3D and Standard 3D screenings, sanitized premium 3D glasses are provided at no extra charge upon hall entry and collected after the show.',
};

const promoFaq = {
  q: 'How does the promo code work?',
  a: 'You can use promo code CINE50 during checkout for an instant ₹50 discount on all movie bookings!',
};

export const INFO_FAQ_ITEMS = [ticketFaq, refundFaq, paymentFaq, cinemaFaq, promoFaq];

export const FAQ_CATEGORIES = [
  { title: 'Booking', items: [promoFaq] },
  { title: 'Payments', items: [paymentFaq] },
  { title: 'Tickets', items: [ticketFaq] },
  { title: 'Refunds', items: [refundFaq] },
  {
    title: 'Accounts',
    items: [
      {
        q: 'Where can I manage my account and bookings?',
        a: 'Sign in through the account page and open your profile to view account details and booking information. If you cannot access your account, use the Contact Us form for assistance.',
      },
    ],
  },
  { title: 'Cinema experience', items: [cinemaFaq] },
];
