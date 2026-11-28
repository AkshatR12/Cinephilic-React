-- Cinephilic Unified MySQL Schema (V1)

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    phone VARCHAR(30),
    city VARCHAR(80) DEFAULT 'Delhi NCR',
    gender VARCHAR(20) DEFAULT 'Male',
    dob DATE,
    avatar_url VARCHAR(500) DEFAULT 'assets/images/avatars/avatar_1.png',
    role VARCHAR(30) NOT NULL DEFAULT 'ROLE_USER',
    auth_provider VARCHAR(30) NOT NULL DEFAULT 'LOCAL',
    wallet_balance INT NOT NULL DEFAULT 450,
    reward_points INT NOT NULL DEFAULT 1280,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS movies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    tagline VARCHAR(350),
    category VARCHAR(50) NOT NULL,
    language VARCHAR(150) NOT NULL,
    rating DECIMAL(3, 1) DEFAULT 8.0,
    runtime VARCHAR(40),
    release_year INT,
    release_date VARCHAR(60),
    price INT NOT NULL DEFAULT 280,
    status VARCHAR(30) NOT NULL DEFAULT 'now_showing',
    format VARCHAR(150),
    overview TEXT,
    poster_path VARCHAR(500),
    banner_path VARCHAR(500),
    backdrop_path VARCHAR(500),
    director VARCHAR(150),
    trailer_key VARCHAR(80),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_movies_category (category),
    INDEX idx_movies_status (status)
);

CREATE TABLE IF NOT EXISTS movie_genres (
    movie_id BIGINT NOT NULL,
    genre VARCHAR(60) NOT NULL,
    PRIMARY KEY (movie_id, genre),
    CONSTRAINT fk_movie_genres_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS movie_cast (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    movie_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    character_name VARCHAR(180) NOT NULL,
    photo_url TEXT,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_movie_cast_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS theatres (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    city VARCHAR(80) NOT NULL,
    location VARCHAR(255) NOT NULL,
    format VARCHAR(150) NOT NULL,
    distance_label VARCHAR(40),
    exec_price INT NOT NULL DEFAULT 280,
    vip_price INT NOT NULL DEFAULT 480,
    club_price INT NOT NULL DEFAULT 240,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_theatres_city (city)
);

CREATE TABLE IF NOT EXISTS shows (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    movie_id BIGINT NOT NULL,
    theatre_id VARCHAR(32) NOT NULL,
    screen_name VARCHAR(80) NOT NULL DEFAULT 'Screen 1',
    show_date DATE NOT NULL,
    show_time VARCHAR(20) NOT NULL,
    format VARCHAR(80) NOT NULL,
    base_price INT NOT NULL DEFAULT 280,
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    CONSTRAINT fk_shows_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    CONSTRAINT fk_shows_theatre FOREIGN KEY (theatre_id) REFERENCES theatres(id) ON DELETE CASCADE,
    INDEX idx_shows_lookup (movie_id, theatre_id, show_date)
);

CREATE TABLE IF NOT EXISTS show_seats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    show_id BIGINT NOT NULL,
    seat_code VARCHAR(10) NOT NULL,
    tier VARCHAR(30) NOT NULL,
    price INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    locked_by_user_id BIGINT NULL,
    locked_until TIMESTAMP NULL,
    UNIQUE KEY uk_show_seat (show_id, seat_code),
    CONSTRAINT fk_show_seats_show FOREIGN KEY (show_id) REFERENCES shows(id) ON DELETE CASCADE,
    CONSTRAINT fk_show_seats_user FOREIGN KEY (locked_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS promo_codes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    discount_amount INT NOT NULL,
    min_order_amount INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_ref VARCHAR(32) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    show_id BIGINT NOT NULL,
    seats_csv VARCHAR(255) NOT NULL,
    ticket_count INT NOT NULL,
    subtotal INT NOT NULL,
    convenience_fee INT NOT NULL DEFAULT 30,
    discount_amount INT NOT NULL DEFAULT 0,
    promo_code VARCHAR(40),
    final_amount INT NOT NULL,
    payment_method VARCHAR(60) NOT NULL,
    booking_status VARCHAR(30) NOT NULL DEFAULT 'Confirmed',
    qr_payload VARCHAR(500) NOT NULL,
    booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_bookings_show FOREIGN KEY (show_id) REFERENCES shows(id),
    INDEX idx_bookings_user (user_id)
);

CREATE TABLE IF NOT EXISTS support_tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_support_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS otp_verifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    target_email VARCHAR(180) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_otp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
