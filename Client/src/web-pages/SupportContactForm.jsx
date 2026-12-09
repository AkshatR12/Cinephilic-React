import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const FORM_SUBMIT_URL = 'https://formsubmit.co/ajax/deepanshu13442@gmail.com';

function getSavedUser() {
  const saved = localStorage.getItem('cinephilic_user');
  return saved ? JSON.parse(saved) : null;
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
    setSending(true);
    setFeedback(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();
    const payload = {
      _subject: `New Cinephilic Query from ${trimmedName}`,
      _replyto: trimmedEmail,
      'User Name': trimmedName,
      'User Email': trimmedEmail,
      'Phone Number': trimmedPhone,
      'Query Message': trimmedMessage,
      _template: 'table',
    };

    try {
      const response = await fetch(FORM_SUBMIT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok || result.success === false || result.success === 'false') {
        throw new Error('The support form service rejected the submission.');
      }

      setFeedback({ type: 'success', text: 'Thank you. Your message has been sent.' });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      setFeedback({
        type: 'error',
        text: 'We could not send your message right now. Please try again later.',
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
