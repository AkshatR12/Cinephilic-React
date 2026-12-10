import { useState } from 'react';
import { submitSupportTicketApi } from '../api/supportApi';
import { useAuth } from '../context/AuthContext';

const SUPPORT_EMAIL = 'deepanshu13442@gmail.com';
const FORM_SUBMIT_URL = `https://formsubmit.co/ajax/${SUPPORT_EMAIL}`;

function getSavedUser() {
  const saved = localStorage.getItem('cinephilic_user');
  return saved ? JSON.parse(saved) : null;
}

async function sendViaFormSubmitRelay({ name, email, phone, message, ticketId }) {
  const response = await fetch(FORM_SUBMIT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      _subject: `New Cinephilic Query #${ticketId} from ${name}`,
      _replyto: email,
      'Ticket ID': `#${ticketId}`,
      'User Name': name,
      'User Email': email,
      'Phone Number': phone,
      'Query Message': message,
      _template: 'table',
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.success === false || result.success === 'false') {
    throw new Error(result.message || 'The email relay service rejected the submission.');
  }
}

export default function SupportContactForm() {
  const auth = useAuth();
  const savedUser = auth?.user || getSavedUser();
  const [name, setName] = useState(savedUser?.name || '');
  const [email, setEmail] = useState(savedUser?.email || '');
  const [phone, setPhone] = useState(savedUser?.phone || '');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !trimmedMessage) {
      setFeedback({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

    setSending(true);
    try {
      const ticket = await submitSupportTicketApi({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        message: trimmedMessage,
      });

      if (!ticket?.emailSent) {
        try {
          await sendViaFormSubmitRelay({
            name: trimmedName,
            email: trimmedEmail,
            phone: trimmedPhone,
            message: trimmedMessage,
            ticketId: ticket?.id ?? '',
          });
        } catch (relayErr) {
          setMessage('');
          setFeedback({
            type: 'error',
            text: `Ticket #${ticket?.id} was saved, but email delivery to ${SUPPORT_EMAIL} failed (${relayErr.message}). Configure SMTP in Server/.env or activate FormSubmit.`,
          });
          return;
        }
      }

      setFeedback({
        type: 'success',
        text: `Thank you. Your support ticket (#${ticket?.id}) has been sent.`,
      });
      if (!savedUser) {
        setName('');
        setEmail('');
        setPhone('');
      }
      setMessage('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'We could not send your message right now. Please try again later.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <form id="contact-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="contact-name">Your Name</label>
        <input
          type="text"
          id="contact-name"
          className="form-control"
          placeholder="Enter your full name"
          autoComplete="name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="contact-email">Email Address</label>
        <input
          type="email"
          id="contact-email"
          className="form-control"
          placeholder="name@example.com"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="contact-phone">Phone / Mobile Number</label>
        <input
          type="tel"
          id="contact-phone"
          className="form-control"
          placeholder="+91 98765 43210"
          autoComplete="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="contact-msg">Your Message / Query</label>
        <textarea
          id="contact-msg"
          className="form-control contact-textarea"
          rows={3}
          placeholder="Describe how we can help you..."
          required
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </div>
      <button
        type="submit"
        id="contact-submit-btn"
        disabled={sending}
        className="btn btn-primary contact-submit-btn"
      >
        {sending ? 'Sending Message...' : 'Submit Message'}
      </button>
      {feedback && (
        <p
          className={`contact-form-feedback contact-form-feedback-${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {feedback.text}
        </p>
      )}
    </form>
  );
}
