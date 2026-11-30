import { useEffect, useState } from 'react';
import { createBookingApi, validatePromoApi } from '../api/bookingApi';
import { getAccessToken } from '../api/httpClient';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../routes/RouterContext';
import './Checkout.css';

export default function Checkout() {
  const { navigate } = useRouter();
  const auth = useAuth();

  const [booking, setBooking] = useState(null);
  const [payMethod, setPayMethod] = useState('card');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [promoStatus, setPromoStatus] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const [cardNumber, setCardNumber] = useState('4532 8892 1092 8921');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('882');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  useEffect(() => {
    const user = auth?.user || JSON.parse(localStorage.getItem('cinephilic_user') || 'null');
    if (!user) {
      alert('Please sign in to complete your booking.');
      navigate('/auth?mode=login');
      return;
    }

    const raw = localStorage.getItem('cinephilic_current_booking');
    if (!raw) {
      alert('No active booking session found. Redirecting to movies catalog.');
      navigate('/movies');
      return;
    }

    try {
      setBooking(JSON.parse(raw));
    } catch {
      navigate('/movies');
    }
  }, [auth?.user, navigate]);

  if (!booking) return null;

  const convenienceFee = 30;
  const grandTotal = Math.max(0, (booking.totalAmount || 0) + convenienceFee - discount);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (!code) return;

    if (getAccessToken()) {
      try {
        const res = await validatePromoApi(code, booking.totalAmount || 0);
        if (res?.valid) {
          const amt = Number(res.discountAmount || 0);
          setDiscount(amt);
          setAppliedPromoCode(res.code || code);
          setPromoStatus({
            ok: true,
            text: res.message || `Promo code "${code}" applied! ₹${amt} Discount`,
          });
        } else {
          setDiscount(0);
          setAppliedPromoCode('');
          setPromoStatus({
            ok: false,
            text: res?.message || 'Invalid promo code.',
          });
        }
        return;
      } catch {
        // Fall through to local promo check if offline
      }
    }

    if (code === 'CINE50' || code === 'VIP25') {
      setDiscount(50);
      setAppliedPromoCode(code);
      setPromoStatus({
        ok: true,
        text: `Promo code "${code}" applied! ₹50 Discount`,
      });
    } else {
      setDiscount(0);
      setAppliedPromoCode('');
      setPromoStatus({
        ok: false,
        text: 'Invalid code. Use "CINE50" for ₹50 off.',
      });
    }
  };

  const handleConfirmPayment = async () => {
    setProcessing(true);
    setCheckoutError('');

    const methodLabels = {
      card: 'Credit / Debit Card',
      upi: 'UPI Instant',
      netbanking: 'Netbanking',
    };

    const currentUser = auth?.user || JSON.parse(localStorage.getItem('cinephilic_user') || 'null');
    let confirmedTicket = null;

    if (getAccessToken() && booking.showId) {
      try {
        const created = await createBookingApi({
          showId: booking.showId,
          seatCodes: booking.seats || [],
          promoCode: appliedPromoCode || undefined,
          paymentMethod: payMethod,
        });

        confirmedTicket = {
          ...booking,
          bookingRef: created.bookingRef,
          showId: created.showId,
          movieTitle: created.movieTitle,
          moviePoster: created.moviePoster,
          movieGenre: booking.movie?.genre,
          movieLanguage: created.movieLanguage || booking.movie?.language || 'Hindi',
          movieFormat: created.movieFormat || booking.movie?.format || 'IMAX 2D',
          movieRuntime: created.movieRuntime || booking.movie?.runtime || '2h 30m',
          certificate: booking.movie?.certificate || 'UA13+',
          theatre: created.theatreName,
          theatreName: created.theatreName,
          theatreLocation: created.theatreLocation || booking.theatreLocation,
          screenName: created.screenName,
          bookingDate: created.bookingDate,
          showTime: created.showTime,
          seats: created.seats,
          subtotal: created.subtotal,
          convenienceFee: created.convenienceFee,
          discountAmount: created.discountAmount,
          promoCode: created.promoCode,
          finalAmount: created.finalAmount,
          paymentMethod: methodLabels[created.paymentMethod] || created.paymentMethod || 'Confirmed',
          qrPayload: created.qrPayload,
          userEmail: created.userEmail || currentUser?.email || 'user@cinephilic.com',
          userName: created.userName || currentUser?.name || 'Cinephile User',
          status: created.status || 'CONFIRMED',
        };
      } catch (err) {
        setCheckoutError(err.message || 'Booking could not be confirmed with the server.');
        setProcessing(false);
        return;
      }
    }

    if (!confirmedTicket) {
      confirmedTicket = {
        ...booking,
        movieTitle: booking.movie?.title || 'Cinephilic Premiere',
        moviePoster: booking.movie?.poster_path || booking.movie?.poster || 'attributes/posters/ramayana.jpg',
        movieGenre: booking.movie?.genre,
        movieFormat: booking.movie?.format || 'IMAX 2D',
        movieLanguage: booking.movie?.language || 'Hindi',
        movieRuntime: booking.movie?.runtime || '2h 30m',
        certificate: booking.movie?.certificate || 'UA13+',
        theatreName: booking.theatre || booking.theatreName || 'PVR: Elante',
        theatreLocation: booking.theatreLocation || 'Chandigarh',
        subtotal: booking.totalAmount || 0,
        convenienceFee,
        discountAmount: discount,
        promoCode: appliedPromoCode || null,
        finalAmount: grandTotal,
        paymentMethod: methodLabels[payMethod] || 'Credit / Debit Card',
        bookingDate: booking.bookingDate || new Date().toLocaleDateString(),
        userEmail: currentUser ? currentUser.email : 'user@cinephilic.com',
        userName: currentUser ? currentUser.name : 'Cinephile User',
        status: 'Confirmed',
      };
    }

    const existingBookings = JSON.parse(localStorage.getItem('cinephilic_user_bookings') || '[]');
    existingBookings.unshift(confirmedTicket);
    localStorage.setItem('cinephilic_user_bookings', JSON.stringify(existingBookings));
    localStorage.setItem('cinephilic_last_confirmed', JSON.stringify(confirmedTicket));

    navigate(`/confirmation?ref=${encodeURIComponent(confirmedTicket.bookingRef)}`);
  };

  return (
    <main className="container checkout-page">
      <div className="checkout-grid">
        <div>
          <div className="checkout-card">
            <h3>1. Choose Payment Method</h3>
            <div className="payment-methods" id="payment-methods-group">
              <label
                className={`payment-option${payMethod === 'card' ? ' active' : ''}`}
                htmlFor="pay-card"
              >
                <input
                  type="radio"
                  id="pay-card"
                  name="pay-method"
                  value="card"
                  checked={payMethod === 'card'}
                  onChange={() => setPayMethod('card')}
                />
                <div className="payment-option-body">
                  <strong>Credit / Debit Card</strong>
                  <p>Visa, MasterCard, RuPay, Amex</p>
                </div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
              </label>

              <label
                className={`payment-option${payMethod === 'upi' ? ' active' : ''}`}
                htmlFor="pay-upi"
              >
                <input
                  type="radio"
                  id="pay-upi"
                  name="pay-method"
                  value="upi"
                  checked={payMethod === 'upi'}
                  onChange={() => setPayMethod('upi')}
                />
                <div className="payment-option-body">
                  <strong>UPI Instant Payment</strong>
                  <p>Google Pay, PhonePe, Paytm, BHIM</p>
                </div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                  <line x1="12" y1="18" x2="12.01" y2="18" />
                </svg>
              </label>

              <label
                className={`payment-option${payMethod === 'netbanking' ? ' active' : ''}`}
                htmlFor="pay-netbanking"
              >
                <input
                  type="radio"
                  id="pay-netbanking"
                  name="pay-method"
                  value="netbanking"
                  checked={payMethod === 'netbanking'}
                  onChange={() => setPayMethod('netbanking')}
                />
                <div className="payment-option-body">
                  <strong>Netbanking</strong>
                  <p>HDFC, ICICI, SBI, Axis &amp; all major banks</p>
                </div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 21h18M3 10h18M5 10v11M19 10v11M9 10v11M14 10v11M12 3L2 8h20L12 3z" />
                </svg>
              </label>
            </div>

            {payMethod === 'card' && (
              <div id="card-fields" className="payment-method-fields">
                <div className="form-group">
                  <label>Card Number</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="4532 •••• •••• 8921"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                </div>
                <div className="card-two-col">
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="MM/YY"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV / CVC</label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="•••"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {payMethod === 'upi' && (
              <div id="upi-fields" className="payment-method-fields">
                <div className="form-group">
                  <label>Virtual Payment Address (UPI ID)</label>
                  <input
                    type="text"
                    id="upi-id-input"
                    className="form-control"
                    placeholder="username@okhdfcbank or yourname@paytm"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                </div>
                <p className="payment-helper-text">
                  You will receive a payment request on your UPI app to authorize.
                </p>
              </div>
            )}

            {payMethod === 'netbanking' && (
              <div id="netbanking-fields" className="payment-method-fields">
                <div className="form-group">
                  <label>Select Bank</label>
                  <select
                    className="form-control checkout-bank-select"
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                  >
                    <option>HDFC Bank</option>
                    <option>State Bank of India (SBI)</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                    <option>Kotak Mahindra Bank</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="checkout-card">
            <h3>2. Promo Code &amp; Offers</h3>
            <p className="promo-hint-text">
              Use promo code <strong className="promo-code-highlight">CINE50</strong> for ₹50 instant
              discount
            </p>
            <div className="promo-wrap">
              <input
                type="text"
                id="promo-input"
                className="form-control"
                placeholder="Enter promo code (e.g. CINE50)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <button
                type="button"
                id="apply-promo-btn"
                className="btn btn-secondary"
                onClick={handleApplyPromo}
              >
                Apply
              </button>
            </div>
            {promoStatus && (
              <div
                id="promo-status"
                className={`promo-status-msg ${promoStatus.ok ? 'ok' : 'err'}`}
              >
                {promoStatus.text}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="checkout-card checkout-summary-sticky">
            <h3>Order Overview</h3>
            <h4 id="checkout-movie-title" className="checkout-movie-title">
              {booking.movie?.title || 'Movie Title'}
            </h4>
            <p id="checkout-show-info" className="checkout-show-info">
              {booking.theatre || 'Cinephilic IMAX Plaza'} &bull; {booking.showTime}
            </p>
            <p className="checkout-seats-box">
              Seats:{' '}
              <strong id="checkout-seats" className="checkout-seats-highlight">
                {booking.seats.join(', ')} ({booking.seats.length} Tickets)
              </strong>
            </p>

            <div className="price-row">
              <span>Tickets Subtotal</span>
              <span id="checkout-subtotal" className="price-val-light">
                ₹{booking.totalAmount}
              </span>
            </div>
            <div className="price-row">
              <span>Convenience Fee &amp; Taxes</span>
              <span id="checkout-fee" className="price-val-light">
                ₹{convenienceFee}
              </span>
            </div>
            {discount > 0 && (
              <div id="checkout-discount-row" className="price-row promo-discount-row">
                <span>Promo Discount ({appliedPromoCode || 'PROMO'})</span>
                <span id="checkout-discount">-₹{discount}</span>
              </div>
            )}
            <div className="price-row total">
              <span>Total Payable</span>
              <span id="checkout-total">₹{grandTotal}</span>
            </div>

            {checkoutError && (
              <div className="promo-status-msg err" style={{ marginBottom: '12px' }}>
                {checkoutError}
              </div>
            )}

            <button
              type="button"
              id="pay-now-btn"
              disabled={processing}
              className="btn btn-primary checkout-pay-btn"
              onClick={handleConfirmPayment}
            >
              {processing ? 'Processing Payment...' : `Confirm & Pay ₹${grandTotal}`}
            </button>

            <div className="checkout-terms-note">
              By clicking confirm, you agree to Cinephilic terms of ticketing.
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
