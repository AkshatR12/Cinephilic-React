import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../routes/RouterContext';
import { FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
import './Profile.css';

const AVATAR_LIST = [
  { id: 1, path: 'assets/images/avatars/avatar_1.png', label: 'Sunglasses Hoodie Boy' },
  { id: 2, path: 'assets/images/avatars/avatar_2.png', label: 'Headphones Gamer Boy' },
  { id: 3, path: 'assets/images/avatars/avatar_3.png', label: 'Winking Hoodie Boy' },
  { id: 4, path: 'assets/images/avatars/avatar_4.png', label: 'Baseball Cap Boy' },
  { id: 5, path: 'assets/images/avatars/avatar_5.png', label: 'Classic Glasses Boy' },
  { id: 6, path: 'assets/images/avatars/avatar_6.png', label: 'Cute Hoodie Boy' },
  { id: 7, path: 'assets/images/avatars/avatar_7.png', label: 'Cheerful Hoodie Boy' },
  { id: 8, path: 'assets/images/avatars/avatar_8.png', label: 'Backpack Cap Boy' },
  { id: 9, path: 'assets/images/avatars/avatar_9.png', label: 'Iced Coffee Glasses Boy' },
  { id: 10, path: 'assets/images/avatars/avatar_10.png', label: 'Sunglasses Long Hair Girl' },
  { id: 11, path: 'assets/images/avatars/avatar_11.png', label: 'Headphones Music Girl' },
  { id: 12, path: 'assets/images/avatars/avatar_12.png', label: 'Winking Long Hair Girl' },
  { id: 13, path: 'assets/images/avatars/avatar_13.png', label: 'Baseball Cap Girl' },
  { id: 14, path: 'assets/images/avatars/avatar_14.png', label: 'Cute Glasses Girl' },
  { id: 15, path: 'assets/images/avatars/avatar_15.png', label: 'Bun Hair Hoodie Girl' },
  { id: 16, path: 'assets/images/avatars/avatar_16.png', label: 'Smiling Aesthetic Girl' },
  { id: 17, path: 'assets/images/avatars/avatar_17.png', label: 'Blue Cap Girl' },
  { id: 18, path: 'assets/images/avatars/avatar_18.png', label: 'Pink Hoodie Coffee Girl' },
];

const CITIES = ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Chandigarh', 'Hyderabad', 'Pune'];

function readUserBookings() {
  try {
    return JSON.parse(localStorage.getItem('cinephilic_user_bookings') || '[]');
  } catch {
    return [];
  }
}

export default function Profile() {
  const { navigate } = useRouter();
  const auth = useAuth();
  const fileInputRef = useRef(null);
  const otpInputsRef = useRef([]);

  const user = auth?.user || JSON.parse(localStorage.getItem('cinephilic_user') || 'null');

  const [activeTab, setActiveTab] = useState('active');
  const [bookings, setBookings] = useState(readUserBookings);
  const [customAvatars, setCustomAvatars] = useState([]);

  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editCity, setEditCity] = useState(
    user?.city || localStorage.getItem('cinephilic_location') || 'Delhi NCR'
  );
  const [editGender, setEditGender] = useState(user?.gender || 'Male');
  const [editDob, setEditDob] = useState(user?.dob || '2000-01-01');
  const [selectedAvatar, setSelectedAvatar] = useState(
    user?.avatar || 'assets/images/avatars/avatar_1.png'
  );

  // OTP Modal State
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('492815');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpSeconds, setOtpSeconds] = useState(59);
  const [pendingChanges, setPendingChanges] = useState(null);

  // Past Details & Cancel Refund Modals
  const [pastModalTicket, setPastModalTicket] = useState(null);
  const [cancelModalInfo, setCancelModalInfo] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth?mode=login');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!otpModalOpen) return undefined;
    const timer = setInterval(() => {
      setOtpSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpModalOpen]);

  const { activePasses, memoryPasses, cancelledPasses } = useMemo(() => {
    const active = bookings.filter(
      (b) => b && !(b.status || '').includes('Cancelled') && !(b.status || '').includes('Completed')
    );
    const cancelled = bookings.filter((b) => b && (b.status || '').includes('Cancelled'));
    const memory = bookings.filter((b) => b && (b.status || '').includes('Completed'));
    return { activePasses: active, memoryPasses: memory, cancelledPasses: cancelled };
  }, [bookings]);

  if (!user) return null;

  const avatarOptions = [...customAvatars, ...AVATAR_LIST];

  const handleCustomAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl === 'string') {
        setCustomAvatars((prev) => [
          { id: `custom-${Date.now()}`, path: dataUrl, label: 'Custom Upload' },
          ...prev,
        ]);
        setSelectedAvatar(dataUrl);
        alert('Custom picture selected! Click "Save Profile Changes" below to apply.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim() || !editPhone.trim()) {
      alert('Please fill out all required profile fields.');
      return;
    }

    setPendingChanges({
      name: editName.trim(),
      email: editEmail.trim(),
      phone: editPhone.trim(),
      city: editCity,
      gender: editGender,
      dob: editDob,
      avatar: selectedAvatar,
    });

    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpSeconds(59);
    setOtpModalOpen(true);

    setTimeout(() => {
      otpInputsRef.current[0]?.focus();
    }, 50);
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

  const verifyOtpCode = () => {
    const entered = otpDigits.join('').trim();
    if (entered.length < 6) {
      alert('Please enter all 6 digits of the OTP code.');
      return;
    }
    if (entered === generatedOtp) {
      if (pendingChanges) {
        auth?.updateUser(pendingChanges);
        localStorage.setItem('cinephilic_location', pendingChanges.city);
      }
      setOtpModalOpen(false);
      alert('Profile details & location updated successfully!');
    } else {
      alert(`Invalid OTP Code. Please enter the demo code shown on screen (${generatedOtp}).`);
    }
  };

  const viewEPassConfirmation = (ticket) => {
    const payload = {
      ...ticket,
      userName: user.name || 'User',
      userEmail: user.email || '',
      userPhone: user.phone || '',
    };
    localStorage.setItem('cinephilic_last_confirmed', JSON.stringify(payload));
    navigate('/confirmation');
  };

  const cancelUserPass = (refCode) => {
    let targetAmount = 0;
    let targetMovie = 'Movie Pass';

    const updated = bookings.map((b) => {
      if (b && (b.bookingRef === refCode || b.id === refCode)) {
        targetAmount = b.finalAmount || b.totalAmount || b.price || 0;
        targetMovie = b.movie?.title || b.movieTitle || 'Movie Pass';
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

    setCancelModalInfo({ refCode, movieTitle: targetMovie, amount: targetAmount });
  };

  const renderPassCards = (passes, canCancel) =>
    passes.map((b, idx) => {
      const isCancelled = (b.status || '').includes('Cancelled');
      const movieTitle = b.movie?.title || b.movieTitle || 'Movie Pass';
      const posterPath = normalizeAssetPath(
        b.movie?.poster_path || b.poster || 'attributes/posters/mirzapur.jpg',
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
                    onClick={() => cancelUserPass(bookingRef)}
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
            <img
              id="user-avatar-img"
              src={normalizeAssetPath(user.avatar, '/assets/images/avatars/avatar_1.png')}
              alt="User Avatar"
              className="dashboard-avatar-img"
            />
            <span className="status-indicator-dot" title="Active Cinephile Online" />
            <button
              type="button"
              className="change-avatar-floating-btn"
              onClick={() => setActiveTab('security')}
              title="Change Avatar"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
          </div>

          <div className="dashboard-info-details">
            <div className="user-name-title-row">
              <h2 id="user-name">{(user.name || 'User').toUpperCase()}</h2>
              <span className="rank-pill">CINEPHILE MEMBER</span>
            </div>
            <p id="user-email" className="user-email-text">
              <span>{user.email || ''}</span>
              {user.phone ? ` • ${user.phone}` : ''}
            </p>
            <div className="badges-row">
              <span className="badge badge-gold" id="user-badge">
                VIP CINEPHILE MEMBER &bull; Joined {user.joined || '2026'}
              </span>
              <span className="badge badge-red" id="user-location-badge">
                {user.city || localStorage.getItem('cinephilic_location') || 'Delhi NCR'}
              </span>
              <span className="badge badge-purple">IMAX &amp; Sci-Fi Squad</span>
            </div>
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
          Edit Profile &amp; Avatars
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
              <h2 className="main-header-title">EDIT PROFILE &amp; AVATAR</h2>
            </div>

            <div className="edit-profile-card">
              <div className="avatar-chooser-box">
                <div className="chooser-label">Choose Avatar or Upload Custom Picture:</div>

                <div className="active-avatar-bar">
                  <div className="active-avatar-square-frame">
                    <img
                      id="edit-avatar-preview-img"
                      src={normalizeAssetPath(selectedAvatar, '/assets/images/avatars/avatar_1.png')}
                      alt="Active Avatar"
                    />
                  </div>
                  <div>
                    <div className="active-avatar-heading">Active Profile Picture</div>
                    <div className="active-avatar-subtext">
                      Choose from presets below or upload from phone/pc folder.
                    </div>
                  </div>
                </div>

                <div className="preset-avatars-row" id="avatars-grid-container">
                  {avatarOptions.map((item) => (
                    <div
                      key={item.id}
                      className={`avatar-option-card${
                        item.path === selectedAvatar ? ' selected' : ''
                      }`}
                      onClick={() => setSelectedAvatar(item.path)}
                      title={item.label}
                    >
                      <img
                        src={normalizeAssetPath(item.path, '/assets/images/avatars/avatar_1.png')}
                        alt={item.label}
                      />
                    </div>
                  ))}
                </div>

                <div className="custom-upload-wrapper">
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="custom-avatar-upload-input"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleCustomAvatarUpload}
                  />
                  <button
                    type="button"
                    className="btn-custom-upload"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <span className="upload-icon">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                    </span>
                    <span className="upload-text">
                      Choose Picture from Phone / Computer Folder
                    </span>
                  </button>
                </div>
              </div>

              <form id="profile-custom-form" onSubmit={handleProfileSubmit} className="profile-inputs-form">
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
                  <label htmlFor="edit-user-email">Official Gmail / Email</label>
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
                    Updating email triggers 6-digit OTP confirmation to your Gmail.
                  </div>
                </div>

                <div className="form-group-custom">
                  <label htmlFor="edit-user-phone">Phone Number (WhatsApp / Mobile)</label>
                  <input
                    type="tel"
                    id="edit-user-phone"
                    className="form-input-custom"
                    placeholder="+919876543210"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                  />
                </div>

                <div className="form-row-two-col">
                  <div className="form-group-custom">
                    <label htmlFor="edit-user-city">Preferred City / Location</label>
                    <select
                      id="edit-user-city"
                      className="form-input-custom form-select-custom"
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group-custom">
                    <label htmlFor="edit-user-gender">Gender</label>
                    <select
                      id="edit-user-gender"
                      className="form-input-custom form-select-custom"
                      value={editGender}
                      onChange={(e) => setEditGender(e.target.value)}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other / Secret</option>
                    </select>
                  </div>
                </div>

                <div className="form-group-custom">
                  <label htmlFor="edit-user-dob">Date of Birth (DOB)</label>
                  <input
                    type="date"
                    id="edit-user-dob"
                    className="form-input-custom"
                    value={editDob}
                    onChange={(e) => setEditDob(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary save-profile-cta-btn">
                  Save Profile Changes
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

            <div className="simulated-otp-banner">
              Demo Verification OTP Code:{' '}
              <span id="simulated-otp-code" style={{ letterSpacing: '2px' }}>
                {generatedOtp}
              </span>
            </div>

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

      {/* Cancellation & Refund Initiated Modal */}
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

            <span className="badge cancel-success-badge">CANCELLATION SUCCESSFUL</span>
            <h3 className="cancel-modal-title">Refund Initiated</h3>
            <p className="cancel-modal-desc">
              Refund initiated. Contact customer support for more info regarding your refund status
              and transaction details.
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
            </div>

            <div className="cancel-modal-actions">
              <a
                href="/info#contact"
                onClick={() => setCancelModalInfo(null)}
                className="btn btn-primary"
              >
                Contact Customer Support
              </a>
              <button
                type="button"
                onClick={() => setCancelModalInfo(null)}
                className="btn btn-secondary"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
