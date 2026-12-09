import { useEffect, useMemo, useRef, useState } from 'react';
import { cancelBookingApi, getMyBookingsApi } from '../api/bookingApi';
import { getAccessToken } from '../api/httpClient';
import { sendProfileOtpApi, updateProfileApi } from '../api/userApi';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../routes/RouterContext';
import { getAvatarSrc, getUserInitials } from '../utils/avatar';
import { FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
import { SUGGESTED_CITIES, detectGpsLocation } from '../utils/geolocation';
import './Profile.css';

const LANGUAGES = ['Hindi', 'English', 'Punjabi', 'Tamil', 'Telugu', 'Malayalam'];
const FORMATS = ['IMAX 3D', 'Dolby Atmos', '4DX', '2D Standard'];
const MARITAL_OPTIONS = ['Single', 'Married', 'Prefer not to say'];

function readUserBookings() {
  try {
    return JSON.parse(localStorage.getItem('cinephilic_user_bookings') || '[]');
  } catch {
    return [];
  }
}

function readSavedUser() {
  try {
    const raw = localStorage.getItem('cinephilic_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function preserveOptionalValue(value, savedValue) {
  const trimmedValue = typeof value === 'string' ? value.trim() : '';
  const trimmedSavedValue = typeof savedValue === 'string' ? savedValue.trim() : savedValue;
  return trimmedValue || trimmedSavedValue || null;
}

export default function Profile() {
  const { navigate } = useRouter();
  const auth = useAuth();
  const otpInputsRef = useRef([]);

  const user = auth?.user || readSavedUser();

  const avatarSrc = getAvatarSrc(user?.avatar, user?.picture, user?.avatarUrl);
  const [failedAvatarSrc, setFailedAvatarSrc] = useState('');
  const [activeTab, setActiveTab] = useState('active');
  const [bookings, setBookings] = useState(readUserBookings);

  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editCity, setEditCity] = useState(user?.city || '');
  const [editGender, setEditGender] = useState(user?.gender || '');
  const [editDob, setEditDob] = useState(user?.dob || '');
  const [editMaritalStatus, setEditMaritalStatus] = useState(user?.maritalStatus || '');
  const [editAddressLine, setEditAddressLine] = useState(user?.addressLine || '');
  const [editLandmark, setEditLandmark] = useState(user?.landmark || '');
  const [editPincode, setEditPincode] = useState(user?.pincode || '');
  const [editState, setEditState] = useState(user?.state || '');
  const [editPrefLang, setEditPrefLang] = useState(user?.preferredLanguage || '');
  const [editPrefFormat, setEditPrefFormat] = useState(user?.preferredFormat || '');
  const [editBio, setEditBio] = useState(user?.bio || '');

  const [savingProfile, setSavingProfile] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);

  // OTP Modal State
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpSeconds, setOtpSeconds] = useState(300);
  const [pendingChanges, setPendingChanges] = useState(null);
  const [otpError, setOtpError] = useState('');

  // Past Details & Cancel Confirm / Refund Modals
  const [pastModalTicket, setPastModalTicket] = useState(null);
  const [cancelConfirmTarget, setCancelConfirmTarget] = useState(null);
  const [cancellingTicket, setCancellingTicket] = useState(false);
  const [cancelModalInfo, setCancelModalInfo] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth?mode=login');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!auth?.user) return;
    setEditName(auth.user.name || '');
    setEditEmail(auth.user.email || '');
    setEditPhone(auth.user.phone || '');
    setEditCity(auth.user.city || '');
    setEditGender(auth.user.gender || '');
    setEditDob(auth.user.dob || '');
    setEditMaritalStatus(auth.user.maritalStatus || '');
    setEditAddressLine(auth.user.addressLine || '');
    setEditLandmark(auth.user.landmark || '');
    setEditPincode(auth.user.pincode || '');
    setEditState(auth.user.state || '');
    setEditPrefLang(auth.user.preferredLanguage || '');
    setEditPrefFormat(auth.user.preferredFormat || '');
    setEditBio(auth.user.bio || '');
  }, [auth?.user]);

  useEffect(() => {
    if (!getAccessToken()) return undefined;
    let cancelled = false;

    getMyBookingsApi()
      .then((serverBookings) => {
        if (cancelled || !Array.isArray(serverBookings)) return;
        setBookings(serverBookings);
        localStorage.setItem('cinephilic_user_bookings', JSON.stringify(serverBookings));
      })
      .catch(() => {
        // Keep localStorage bookings if server is offline
      });

    return () => {
      cancelled = true;
    };
  }, [auth?.user?.id]);

  useEffect(() => {
    if (!otpModalOpen) return undefined;
    const timer = setInterval(() => {
      setOtpSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpModalOpen]);

  const { activePasses, memoryPasses, cancelledPasses } = useMemo(() => {
    const statusOf = (b) => (b?.status || '').toLowerCase();
    const active = bookings.filter(
      (b) => b && !statusOf(b).includes('cancelled') && !statusOf(b).includes('completed')
    );
    const cancelled = bookings.filter((b) => b && statusOf(b).includes('cancelled'));
    const memory = bookings.filter((b) => b && statusOf(b).includes('completed'));
    return { activePasses: active, memoryPasses: memory, cancelledPasses: cancelled };
  }, [bookings]);

  if (!user) return null;

  const handleDetectGps = async () => {
    setProfileFeedback(null);
    setDetectingGps(true);
    try {
      const loc = await detectGpsLocation();
      if (loc.city) setEditCity(loc.city);
      if (loc.state) setEditState(loc.state);
      if (loc.pincode) setEditPincode(loc.pincode);
      if (loc.landmark) setEditLandmark(loc.landmark);
      if (loc.addressLine) setEditAddressLine(loc.addressLine);
      setProfileFeedback({
        type: 'success',
        text: `GPS location detected: ${[loc.city, loc.state].filter(Boolean).join(', ') || 'Coordinates captured'}. Click "Save Profile Changes" to store it.`,
      });
    } catch (err) {
      setProfileFeedback({ type: 'error', text: err.message || 'Could not detect GPS location.' });
    } finally {
      setDetectingGps(false);
    }
  };

  const applyProfileSave = async (payload) => {
    if (!getAccessToken()) {
      auth?.updateUser(payload);
      if (payload.city) localStorage.setItem('cinephilic_location', payload.city);
      setProfileFeedback({ type: 'success', text: 'Profile details updated locally!' });
      return true;
    }

    const updatedUser = await updateProfileApi(payload);
    auth?.updateUser(updatedUser);
    if (updatedUser?.city) {
      localStorage.setItem('cinephilic_location', updatedUser.city);
    }
    setProfileFeedback({ type: 'success', text: 'Profile details saved to your Cinephilic account!' });
    return true;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileFeedback(null);

    if (!editName.trim() || !editEmail.trim()) {
      setProfileFeedback({ type: 'error', text: 'Full Name and Email Address are required.' });
      return;
    }

    const payload = {
      name: editName.trim(),
      email: editEmail.trim(),
      phone: preserveOptionalValue(editPhone, user?.phone),
      city: preserveOptionalValue(editCity, user?.city),
      gender: preserveOptionalValue(editGender, user?.gender),
      dob: preserveOptionalValue(editDob, user?.dob),
      maritalStatus: preserveOptionalValue(editMaritalStatus, user?.maritalStatus),
      addressLine: preserveOptionalValue(editAddressLine, user?.addressLine),
      landmark: preserveOptionalValue(editLandmark, user?.landmark),
      pincode: preserveOptionalValue(editPincode, user?.pincode),
      state: preserveOptionalValue(editState, user?.state),
      preferredLanguage: preserveOptionalValue(editPrefLang, user?.preferredLanguage),
      preferredFormat: preserveOptionalValue(editPrefFormat, user?.preferredFormat),
      bio: preserveOptionalValue(editBio, user?.bio),
      avatar: user?.avatar,
    };

    const emailChanged = payload.email.toLowerCase() !== (user.email || '').trim().toLowerCase();

    setSavingProfile(true);
    try {
      if (emailChanged) {
        setPendingChanges(payload);
        setOtpError('');
        setOtpDigits(['', '', '', '', '', '']);
        if (getAccessToken()) {
          const otpRes = await sendProfileOtpApi(payload.email);
          setGeneratedOtp(otpRes?.demoOtp || '');
          setOtpSeconds(otpRes?.expiresInSeconds || 300);
        } else {
          setGeneratedOtp(Math.floor(100000 + Math.random() * 900000).toString());
          setOtpSeconds(59);
        }
        setOtpModalOpen(true);
        setTimeout(() => otpInputsRef.current[0]?.focus(), 50);
      } else {
        await applyProfileSave(payload);
      }
    } catch (err) {
      setProfileFeedback({ type: 'error', text: err.message || 'Could not update profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleOtpChange = (index, val) => {
    const clean = val.slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const verifyOtpCode = async () => {
    const entered = otpDigits.join('').trim();
    if (entered.length < 6) {
      setOtpError('Please enter all 6 digits of the OTP code.');
      return;
    }
    if (!pendingChanges) return;

    setSavingProfile(true);
    setOtpError('');
    try {
      if (getAccessToken()) {
        await applyProfileSave({ ...pendingChanges, otpCode: entered });
        setOtpModalOpen(false);
      } else if (entered === generatedOtp) {
        await applyProfileSave(pendingChanges);
        setOtpModalOpen(false);
      } else {
        setOtpError(`Invalid OTP code. Enter ${generatedOtp}.`);
      }
    } catch (err) {
      setOtpError(err.message || 'OTP verification failed.');
    } finally {
      setSavingProfile(false);
    }
  };

  const viewEPassConfirmation = (ticket) => {
    const payload = {
      ...ticket,
      userName: ticket.userName || user.name || 'User',
      userEmail: ticket.userEmail || user.email || '',
      userPhone: ticket.userPhone || user.phone || '',
    };
    localStorage.setItem('cinephilic_last_confirmed', JSON.stringify(payload));
    const refQuery = ticket.bookingRef
      ? `?ref=${encodeURIComponent(ticket.bookingRef)}`
      : '';
    navigate(`/confirmation${refQuery}`);
  };

  const cancelUserPass = async (refCode) => {
    let targetAmount = cancelConfirmTarget?.amount || 0;
    let targetMovie = cancelConfirmTarget?.movieTitle || 'Movie Pass';
    let targetTheatre = cancelConfirmTarget?.theatreName || 'Cinephilic Cinema';

    setCancellingTicket(true);

    try {
      if (getAccessToken()) {
        try {
          const res = await cancelBookingApi(refCode);
          targetAmount = Number(res?.refundAmount ?? targetAmount ?? 0);
          targetMovie = res?.movieTitle || targetMovie;
          targetTheatre = res?.theatreName || targetTheatre;

          const updated = bookings.map((b) =>
            b && (b.bookingRef === refCode || b.id === refCode)
              ? { ...b, status: 'CANCELLED' }
              : b
          );
          setBookings(updated);
          localStorage.setItem('cinephilic_user_bookings', JSON.stringify(updated));

          if (res?.updatedWalletBalance != null) {
            auth?.updateUser({ walletBalance: res.updatedWalletBalance });
          }
          setCancelConfirmTarget(null);
          setCancelModalInfo({
            refCode,
            movieTitle: targetMovie,
            theatreName: targetTheatre,
            amount: targetAmount,
            updatedWalletBalance: res?.updatedWalletBalance,
            isWalletRefund: res?.updatedWalletBalance != null,
          });
          return;
        } catch (err) {
          alert(err.message || 'Unable to cancel booking.');
          return;
        }
      }

      const updated = bookings.map((b) => {
        if (b && (b.bookingRef === refCode || b.id === refCode)) {
          targetAmount = b.finalAmount || b.totalAmount || b.price || targetAmount || 0;
          targetMovie = b.movie?.title || b.movieTitle || targetMovie;
          targetTheatre = b.theatre || b.theatreName || targetTheatre;
          return { ...b, status: 'Cancelled (Refunded)' };
        }
        return b;
      });

      setBookings(updated);
      localStorage.setItem('cinephilic_user_bookings', JSON.stringify(updated));

      if (user.stats) {
        auth?.updateUser({
          stats: {
            ...user.stats,
            activeShows: Math.max(0, (user.stats.activeShows || 1) - 1),
          },
        });
      }

      setCancelConfirmTarget(null);
      setCancelModalInfo({
        refCode,
        movieTitle: targetMovie,
        theatreName: targetTheatre,
        amount: targetAmount,
        isWalletRefund: false,
      });
    } finally {
      setCancellingTicket(false);
    }
  };

  const renderPassCards = (passes, canCancel) =>
    passes.map((b, idx) => {
      const isCancelled = (b.status || '').toLowerCase().includes('cancelled');
      const movieTitle = b.movie?.title || b.movieTitle || 'Movie Pass';
      const posterPath = normalizeAssetPath(
        b.movie?.poster_path || b.moviePoster || b.poster || 'attributes/posters/mirzapur.jpg',
        FALLBACK_POSTER
      );
      const theatreName = b.theatre || b.theatreName || 'Cinephilic IMAX 4K';
      const showTime = b.showTime || b.time || '10:30 AM';
      const bookingDate = b.bookingDate || b.date || 'Today';
      const seatsList = Array.isArray(b.seats) ? b.seats.join(', ') : b.seats || 'C9, C10';
      const seatsCount = Array.isArray(b.seats) ? b.seats.length : 2;
      const totalAmount = b.finalAmount || b.totalAmount || b.price || 670;
      const bookingRef = b.bookingRef || b.id || `CNV-${idx}`;

      return (
        <div key={bookingRef} className="booking-card">
          <img
            src={posterPath}
            alt={movieTitle}
            className="booking-card-poster"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_POSTER;
            }}
          />

          <div className="booking-card-body">
            <div className="booking-card-badges">
              <span className="badge badge-gold">REF: {bookingRef}</span>
              <span className={`badge ${isCancelled ? 'badge-secondary' : 'badge-red'}`}>
                {b.status || 'Confirmed'}
              </span>
            </div>
            <h3 className="booking-card-title">{movieTitle}</h3>
            <div className="booking-meta">
              <span>Cinema: {theatreName}</span>
              <span>
                Showtime: <strong style={{ color: '#fff' }}>{showTime}</strong> ({bookingDate})
              </span>
              <span>
                Seats: <strong style={{ color: 'var(--dash-accent-red)' }}>{seatsList}</strong> (
                {seatsCount} Tickets)
              </span>
              <span>
                Total Paid: <strong style={{ color: 'var(--dash-accent-gold)' }}>₹{totalAmount}</strong>
              </span>
            </div>
          </div>

          <div className="booking-card-actions">
            {canCancel ? (
              <>
                <button
                  type="button"
                  onClick={() => viewEPassConfirmation(b)}
                  className="btn btn-secondary booking-card-btn"
                >
                  View E-Ticket
                </button>
                {!isCancelled && (
                  <button
                    type="button"
                    onClick={() =>
                      setCancelConfirmTarget({
                        bookingRef,
                        movieTitle,
                        theatreName,
                        showTime,
                        bookingDate,
                        seatsList,
                        amount: totalAmount,
                        posterPath,
                      })
                    }
                    className="btn btn-outline booking-card-cancel-btn"
                  >
                    Cancel Pass
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => setPastModalTicket(b)}
                className="btn btn-outline booking-card-btn"
              >
                View Booking Details
              </button>
            )}
          </div>
        </div>
      );
    });

  const totalPassesCount = activePasses.length + memoryPasses.length + cancelledPasses.length;

  return (
    <main className="container profile-page">
      <div className="dashboard-header-card">
        <div className="dashboard-user-meta">
          <div className="avatar-display-wrapper">
            <div className="avatar-glow-ring" />
            {avatarSrc && failedAvatarSrc !== avatarSrc ? (
              <img
                id="user-avatar-img"
                src={avatarSrc}
                alt={user.name ? `${user.name}'s avatar` : 'User Avatar'}
                className="dashboard-avatar-img"
                onError={() => setFailedAvatarSrc(avatarSrc)}
              />
            ) : (
              <span
                className="dashboard-avatar-fallback"
                role="img"
                aria-label={`${user.name || 'User'} initials`}
              >
                {getUserInitials(user.name)}
              </span>
            )}
            <span className="status-indicator-dot" title="Active Cinephile Online" />
          </div>

          <div className="dashboard-info-details">
            <div className="user-name-title-row">
              <h2 id="user-name">{(user.name || 'User').toUpperCase()}</h2>
            </div>
            <p id="user-email" className="user-email-text">
              <span>{user.email || ''}</span>
              {user.phone ? ` • ${user.phone}` : ''}
            </p>
          </div>
        </div>

        <div className="dashboard-stats-row">
          <div className="stat-pill-card">
            <div className="stat-icon-bg">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
              </svg>
            </div>
            <div>
              <div className="stat-val" id="stat-total-passes">
                {totalPassesCount}
              </div>
              <div className="stat-lbl">Total Passes</div>
            </div>
          </div>

          <div className="stat-pill-card">
            <div className="stat-icon-bg">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                <line x1="7" y1="2" x2="7" y2="22" />
                <line x1="17" y1="2" x2="17" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
              </svg>
            </div>
            <div>
              <div className="stat-val" id="stat-active-shows">
                {activePasses.length}
              </div>
              <div className="stat-lbl">Active Shows</div>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-tabs-bar">
        <button
          type="button"
          className={`dash-tab-btn${activeTab === 'active' ? ' active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          Active Passes <span className="tab-badge">{activePasses.length}</span>
        </button>
        <button
          type="button"
          className={`dash-tab-btn${activeTab === 'memories' ? ' active' : ''}`}
          onClick={() => setActiveTab('memories')}
        >
          Booking History <span className="tab-badge">{memoryPasses.length}</span>
        </button>
        <button
          type="button"
          className={`dash-tab-btn${activeTab === 'cancelled' ? ' active' : ''}`}
          onClick={() => setActiveTab('cancelled')}
        >
          Cancelled Passes <span className="tab-badge">{cancelledPasses.length}</span>
        </button>
        <button
          type="button"
          className={`dash-tab-btn${activeTab === 'security' ? ' active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          Edit Profile
        </button>
      </div>

      {activeTab === 'active' && (
        <div id="active-passes-view" className="dash-view-section active">
          <div className="section-title-row">
            <div>
              <h3 className="dash-section-heading">Your Upcoming Active Movie Passes</h3>
              <p className="dash-section-sub">
                Present your digital pass QR code at the theater entrance
              </p>
            </div>
            <a href="/movies" className="btn btn-primary book-new-btn">
              + Book New Movie
            </a>
          </div>
          <div className="booking-history-list" id="active-passes-list">
            {activePasses.length > 0 ? (
              renderPassCards(activePasses, true)
            ) : (
              <div className="profile-empty-passes">
                <h4>No Active Passes Yet</h4>
                <p>Explore movies and book your first cinema ticket.</p>
                <a href="/movies" className="btn btn-primary profile-empty-cta">
                  Browse Movies
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'memories' && (
        <div id="memories-passes-view" className="dash-view-section active">
          <div className="section-title-row">
            <div>
              <h3 className="dash-section-heading">Booking History &amp; Past Shows</h3>
              <p className="dash-section-sub">
                Archive of all cinema blockbusters you watched on Cinephilic
              </p>
            </div>
          </div>
          <div className="booking-history-list" id="memories-passes-list">
            {memoryPasses.length > 0 ? (
              renderPassCards(memoryPasses, false)
            ) : (
              <div className="profile-empty-passes">
                <h4>No Booking History Yet</h4>
                <p>Your completed movies and past tickets will appear here.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'cancelled' && (
        <div id="cancelled-passes-view" className="dash-view-section active">
          <div className="section-title-row">
            <div>
              <h3 className="dash-section-heading">Cancelled Ticket History</h3>
              <p className="dash-section-sub">
                Full refunds automatically processed for cancelled passes
              </p>
            </div>
          </div>
          <div className="booking-history-list" id="cancelled-passes-list">
            {cancelledPasses.length > 0 ? (
              renderPassCards(cancelledPasses, false)
            ) : (
              <div className="profile-empty-passes">
                <h4>No Cancelled Passes</h4>
                <p>All your active cinema reservations remain confirmed.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div id="security-view" className="dash-view-section active">
          <div className="customize-profile-container">
            <div className="customize-title-block">
              <span className="sub-header-red">CUSTOMIZE YOUR PROFILE</span>
              <h2 className="main-header-title">EDIT PROFILE</h2>
            </div>

            <div className="edit-profile-card">
              {profileFeedback && (
                <div className={`profile-feedback ${profileFeedback.type}`} role="alert">
                  {profileFeedback.text}
                </div>
              )}

              <form id="profile-custom-form" onSubmit={handleProfileSubmit} className="profile-inputs-form">
                <div className="profile-form-section">
                  <h4 className="profile-section-heading">Personal Details</h4>

                  <div className="form-row-two-col">
                    <div className="form-group-custom">
                      <label htmlFor="edit-user-name">Full Name</label>
                      <input
                        type="text"
                        id="edit-user-name"
                        className="form-input-custom"
                        placeholder="Your Name"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </div>

                    <div className="form-group-custom">
                      <label htmlFor="edit-user-phone">Mobile / WhatsApp Number</label>
                      <input
                        type="tel"
                        id="edit-user-phone"
                        className="form-input-custom"
                        placeholder="+91 98765 43210"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group-custom">
                    <label htmlFor="edit-user-email">Email Address</label>
                    <input
                      type="email"
                      id="edit-user-email"
                      className="form-input-custom"
                      placeholder="name@gmail.com"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                    />
                    <div className="input-helper-note">
                      Changing your email triggers 6-digit OTP confirmation; other fields save immediately.
                    </div>
                  </div>

                  <div className="form-row-three-col">
                    <div className="form-group-custom">
                      <label htmlFor="edit-user-dob">Birthday (DOB)</label>
                      <input
                        type="date"
                        id="edit-user-dob"
                        className="form-input-custom"
                        value={editDob}
                        onChange={(e) => setEditDob(e.target.value)}
                      />
                    </div>

                    <div className="form-group-custom">
                      <label htmlFor="edit-user-gender">Identity (Gender)</label>
                      <select
                        id="edit-user-gender"
                        className="form-input-custom form-select-custom"
                        value={editGender}
                        onChange={(e) => setEditGender(e.target.value)}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other / Prefer not to say</option>
                      </select>
                    </div>

                    <div className="form-group-custom">
                      <label htmlFor="edit-user-marital">Marital Status</label>
                      <select
                        id="edit-user-marital"
                        className="form-input-custom form-select-custom"
                        value={editMaritalStatus}
                        onChange={(e) => setEditMaritalStatus(e.target.value)}
                      >
                        <option value="">Select Marital Status</option>
                        {MARITAL_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group-custom">
                    <label htmlFor="edit-user-bio">About Me / Cine Bio (Optional)</label>
                    <input
                      type="text"
                      id="edit-user-bio"
                      className="form-input-custom"
                      placeholder="e.g. Weekend IMAX regular & sci-fi fan"
                      maxLength={300}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                    />
                  </div>
                </div>

                <div className="profile-form-section">
                  <div className="profile-section-header-row">
                    <h4 className="profile-section-heading">Address (Optional)</h4>
                    <button
                      type="button"
                      className="btn-gps-detect"
                      disabled={detectingGps}
                      onClick={handleDetectGps}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                        <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z" />
                        <circle cx="12" cy="11" r="2.2" />
                      </svg>
                      {detectingGps ? 'Detecting GPS...' : 'Detect via GPS'}
                    </button>
                  </div>

                  <div className="form-group-custom">
                    <label htmlFor="edit-user-address">Address Line / Street</label>
                    <input
                      type="text"
                      id="edit-user-address"
                      className="form-input-custom"
                      placeholder="House / Flat No., Building, Street"
                      value={editAddressLine}
                      onChange={(e) => setEditAddressLine(e.target.value)}
                    />
                  </div>

                  <div className="form-row-two-col">
                    <div className="form-group-custom">
                      <label htmlFor="edit-user-landmark">Landmark</label>
                      <input
                        type="text"
                        id="edit-user-landmark"
                        className="form-input-custom"
                        placeholder="Near Metro / Mall"
                        value={editLandmark}
                        onChange={(e) => setEditLandmark(e.target.value)}
                      />
                    </div>

                    <div className="form-group-custom">
                      <label htmlFor="edit-user-pincode">Area Pincode</label>
                      <input
                        type="text"
                        id="edit-user-pincode"
                        className="form-input-custom"
                        placeholder="e.g. 110001"
                        maxLength={12}
                        value={editPincode}
                        onChange={(e) => setEditPincode(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-row-two-col">
                    <div className="form-group-custom">
                      <label htmlFor="edit-user-city">Town / City</label>
                      <input
                        type="text"
                        id="edit-user-city"
                        list="cinephilic-city-suggestions"
                        className="form-input-custom"
                        placeholder="Enter your city or use GPS"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                      />
                      <datalist id="cinephilic-city-suggestions">
                        {SUGGESTED_CITIES.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>

                    <div className="form-group-custom">
                      <label htmlFor="edit-user-state">State</label>
                      <input
                        type="text"
                        id="edit-user-state"
                        className="form-input-custom"
                        placeholder="e.g. Delhi / Maharashtra"
                        value={editState}
                        onChange={(e) => setEditState(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="profile-form-section">
                  <h4 className="profile-section-heading">Cinema Preferences</h4>
                  <div className="form-row-two-col">
                    <div className="form-group-custom">
                      <label htmlFor="edit-user-lang">Preferred Language</label>
                      <select
                        id="edit-user-lang"
                        className="form-input-custom form-select-custom"
                        value={editPrefLang}
                        onChange={(e) => setEditPrefLang(e.target.value)}
                      >
                        <option value="">Select Language</option>
                        {LANGUAGES.map((lang) => (
                          <option key={lang} value={lang}>
                            {lang}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group-custom">
                      <label htmlFor="edit-user-format">Preferred Format</label>
                      <select
                        id="edit-user-format"
                        className="form-input-custom form-select-custom"
                        value={editPrefFormat}
                        onChange={(e) => setEditPrefFormat(e.target.value)}
                      >
                        <option value="">Select Format</option>
                        {FORMATS.map((fmt) => (
                          <option key={fmt} value={fmt}>
                            {fmt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn btn-primary save-profile-cta-btn"
                >
                  {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 6-Digit OTP Verification Modal */}
      {otpModalOpen && (
        <div id="otp-verification-modal" className="otp-modal-overlay active">
          <div className="otp-modal-card">
            <button type="button" onClick={() => setOtpModalOpen(false)} className="otp-close-btn">
              ✕
            </button>

            <div className="otp-shield-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--dash-accent-red)" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <h3 className="otp-modal-title">OTP Authentication Required</h3>
            <p className="otp-modal-sub">
              We sent a 6-digit security verification code to your contact:
              <br />
              <strong id="otp-target-contact" style={{ color: 'var(--dash-accent-gold)' }}>
                {pendingChanges?.email || editEmail}
              </strong>
            </p>

            {generatedOtp && (
              <div className="simulated-otp-banner">
                Demo Verification OTP Code:{' '}
                <span id="simulated-otp-code" style={{ letterSpacing: '2px' }}>
                  {generatedOtp}
                </span>
              </div>
            )}

            {otpError && (
              <div className="profile-feedback error" role="alert">
                {otpError}
              </div>
            )}

            <div className="otp-inputs-row" id="otp-inputs-container">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpInputsRef.current[idx] = el;
                  }}
                  type="text"
                  maxLength={1}
                  className="otp-digit-input"
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                />
              ))}
            </div>

            <div className="otp-timer-text">
              Resend OTP Code in{' '}
              <strong id="otp-timer-count" style={{ color: 'var(--dash-accent-red)' }}>
                {otpSeconds === 0
                  ? '00:00 (Expired)'
                  : `00:${otpSeconds < 10 ? `0${otpSeconds}` : otpSeconds}`}
              </strong>
            </div>

            <button
              type="button"
              onClick={verifyOtpCode}
              className="btn btn-primary otp-verify-btn"
            >
              Verify &amp; Apply Profile Changes
            </button>
          </div>
        </div>
      )}

      {/* Booking History Details Modal */}
      {pastModalTicket && (
        <div id="past-details-modal" className="otp-modal-overlay active">
          <div className="otp-modal-card past-details-modal-card">
            <div className="past-details-header">
              <h3>Booking History Details</h3>
              <button
                type="button"
                onClick={() => setPastModalTicket(null)}
                className="past-details-close"
              >
                &times;
              </button>
            </div>

            <div className="past-details-movie-row">
              <img
                src={normalizeAssetPath(
                  pastModalTicket.movie?.poster_path ||
                  pastModalTicket.poster ||
                  'attributes/posters/mirzapur.jpg',
                  FALLBACK_POSTER
                )}
                alt="Poster"
                className="past-details-poster"
              />
              <div>
                <span className="badge badge-gold" style={{ marginBottom: '6px', display: 'inline-block' }}>
                  {(pastModalTicket.status || 'Completed').toUpperCase()}
                </span>
                <h4 className="past-details-title">
                  {pastModalTicket.movie?.title || pastModalTicket.movieTitle || 'Movie Pass'}
                </h4>
                <div className="past-details-ref">
                  Booking Ref:{' '}
                  <strong>{pastModalTicket.bookingRef || pastModalTicket.id || 'CNV-102938'}</strong>
                </div>
              </div>
            </div>

            <div className="past-details-info-box">
              <div>
                <strong>Booked For:</strong> {user.name || 'User'}
              </div>
              <div>
                <strong>Email ID:</strong> {user.email || ''}
              </div>
              <div>
                <strong>Phone Number:</strong> {user.phone || ''}
              </div>
              <hr className="past-details-divider" />
              <div>
                <strong>Cinema Theatre:</strong> {pastModalTicket.theatre || 'Cinephilic Cinema'}
              </div>
              <div>
                <strong>Showtime &amp; Date:</strong> {pastModalTicket.showTime || '10:30 AM'} (
                {pastModalTicket.bookingDate || 'Today'})
              </div>
              <div>
                <strong>Reserved Seats:</strong>{' '}
                <strong style={{ color: 'var(--dash-accent-red)' }}>
                  {Array.isArray(pastModalTicket.seats)
                    ? pastModalTicket.seats.join(', ')
                    : pastModalTicket.seats || ''}
                </strong>
              </div>
              <div>
                <strong>Total Paid:</strong>{' '}
                <strong style={{ color: 'var(--dash-accent-gold)' }}>
                  ₹{pastModalTicket.finalAmount || pastModalTicket.totalAmount || 0} (Paid)
                </strong>
              </div>
            </div>

            <div className="past-details-footer">
              <button
                type="button"
                onClick={() => setPastModalTicket(null)}
                className="btn btn-secondary"
              >
                Close Summary
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Confirm Ticket Cancellation Modal */}
      {cancelConfirmTarget && (
        <div id="cancel-confirm-modal" className="otp-modal-overlay active">
          <div className="otp-modal-card cancel-modal-card">
            <button
              type="button"
              disabled={cancellingTicket}
              onClick={() => setCancelConfirmTarget(null)}
              className="otp-close-btn"
            >
              ✕
            </button>

            <div className="cancel-warning-circle">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ff2a5f"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>

            <span className="badge cancel-confirm-badge">CONFIRM CANCELLATION</span>
            <h3 className="cancel-modal-title">Cancel This Ticket?</h3>
            <p className="cancel-modal-desc">
              Are you sure you want to cancel your ticket for{' '}
              <strong style={{ color: '#fff' }}>{cancelConfirmTarget.movieTitle}</strong>? Your
              reserved seats (
              <strong style={{ color: 'var(--dash-accent-gold)' }}>
                {cancelConfirmTarget.seatsList}
              </strong>
              ) will be released immediately.
            </p>

            <div className="cancel-summary-box">
              <div className="cancel-summary-row">
                <span>Booking Reference:</span>
                <strong style={{ color: 'var(--dash-accent-red)' }}>
                  {cancelConfirmTarget.bookingRef}
                </strong>
              </div>
              <div className="cancel-summary-row">
                <span>Cinema:</span>
                <strong style={{ color: '#fff' }}>{cancelConfirmTarget.theatreName}</strong>
              </div>
              <div className="cancel-summary-row">
                <span>Showtime:</span>
                <strong style={{ color: '#fff' }}>
                  {cancelConfirmTarget.showTime} ({cancelConfirmTarget.bookingDate})
                </strong>
              </div>
              <div className="cancel-summary-row">
                <span>Refundable Amount:</span>
                <strong style={{ color: 'var(--dash-accent-gold)' }}>
                  ₹{cancelConfirmTarget.amount}
                </strong>
              </div>
            </div>

            <div className="cancel-modal-actions-row">
              <button
                type="button"
                disabled={cancellingTicket}
                onClick={() => setCancelConfirmTarget(null)}
                className="btn btn-secondary"
              >
                Keep My Ticket
              </button>
              <button
                type="button"
                disabled={cancellingTicket}
                onClick={() => cancelUserPass(cancelConfirmTarget.bookingRef)}
                className="btn btn-danger-confirm"
              >
                {cancellingTicket ? 'Cancelling...' : 'Yes, Cancel Ticket'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Cancellation & Refund Initiated Modal */}
      {cancelModalInfo && (
        <div id="cancel-refund-modal" className="otp-modal-overlay active">
          <div className="otp-modal-card cancel-modal-card">
            <button
              type="button"
              onClick={() => setCancelModalInfo(null)}
              className="otp-close-btn"
            >
              ✕
            </button>

            <div className="cancel-success-circle">
              <svg
                width="34"
                height="34"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#22c55e"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>

            <span className="badge cancel-success-badge">TICKET CANCELLED • REFUND INITIATED</span>
            <h3 className="cancel-modal-title">Your Refund Will Be Transferred Soon</h3>
            <p className="cancel-modal-desc">
              Your ticket has been cancelled successfully. Your refund of{' '}
              <strong style={{ color: 'var(--dash-accent-gold)' }}>₹{cancelModalInfo.amount}</strong>{' '}
              will be transferred soon to your{' '}
              {cancelModalInfo.isWalletRefund
                ? 'Cinephilic Wallet / original payment method'
                : 'original payment method'}{' '}
              (typically within 3–5 business days).
            </p>

            <div className="cancel-summary-box">
              <div className="cancel-summary-row">
                <span>Booking Reference:</span>
                <strong style={{ color: 'var(--dash-accent-red)' }}>
                  {cancelModalInfo.refCode}
                </strong>
              </div>
              <div className="cancel-summary-row">
                <span>Movie:</span>
                <strong style={{ color: '#fff' }}>{cancelModalInfo.movieTitle}</strong>
              </div>
              <div className="cancel-summary-row">
                <span>Refund Amount:</span>
                <strong style={{ color: 'var(--dash-accent-gold)' }}>
                  ₹{cancelModalInfo.amount}
                </strong>
              </div>
              <div className="cancel-summary-row">
                <span>Transfer Status:</span>
                <strong style={{ color: '#4ade80' }}>Processing — Transferring Soon</strong>
              </div>
              {cancelModalInfo.updatedWalletBalance != null && (
                <div className="cancel-summary-row">
                  <span>Updated Wallet Balance:</span>
                  <strong style={{ color: '#fff' }}>
                    ₹{cancelModalInfo.updatedWalletBalance}
                  </strong>
                </div>
              )}
            </div>

            <div className="cancel-modal-actions">
              <button
                type="button"
                onClick={() => setCancelModalInfo(null)}
                className="btn btn-primary"
              >
                Done
              </button>
              <a
                href="/info#contact"
                onClick={() => setCancelModalInfo(null)}
                className="btn btn-secondary"
              >
                Need Help? Contact Support
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
