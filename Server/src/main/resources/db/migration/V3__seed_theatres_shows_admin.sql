-- Seed Theatres (15 across 6 cities), Shows, and Default Admin/User Accounts (V3)

INSERT INTO theatres (id, name, city, location, format, distance_label, exec_price, vip_price, club_price) VALUES
('th-1', 'Cinephilic IMAX 4K - Grand Plaza', 'Delhi NCR', 'Downtown Mall, Sector 18, Noida', 'IMAX 3D • Dolby Atmos', '2.4 km', 280, 480, 240),
('th-2', 'Cinephilic Luxe Multiplex', 'Delhi NCR', 'Select Citywalk, Saket, New Delhi', '4DX • Dolby 7.1', '4.1 km', 320, 550, 260),
('th-3', 'Cinephilic Royal Cinema', 'Delhi NCR', 'Connaught Place, Central Delhi', '2D • Standard', '5.8 km', 240, 420, 200),
('th-4', 'Cinephilic Cineplex PVR', 'Delhi NCR', 'Ambience Mall, NH-8, Gurugram', 'IMAX 2D • ScreenX', '7.2 km', 300, 500, 250),
('th-5', 'Cinephilic Phoenix Palladium IMAX', 'Mumbai', 'High Street Phoenix, Lower Parel, Mumbai', 'IMAX Laser • Dolby Atmos', '1.8 km', 350, 650, 290),
('th-6', 'Cinephilic Bandra Luxe', 'Mumbai', 'Linking Road, Bandra West, Mumbai', '4DX • Dolby Atmos', '3.2 km', 320, 580, 270),
('th-7', 'Cinephilic R-City Multiplex', 'Mumbai', 'LBS Marg, Ghatkopar West, Mumbai', '2D • Dolby 7.1', '6.5 km', 260, 450, 220),
('th-8', 'Cinephilic Forum IMAX', 'Bengaluru', 'Hosur Road, Koramangala, Bengaluru', 'IMAX 3D • Dolby Atmos', '2.1 km', 300, 520, 250),
('th-9', 'Cinephilic Orion Luxe', 'Bengaluru', 'Brigade Gateway, Rajajinagar, Bengaluru', '4DX • Dolby 7.1', '4.8 km', 310, 540, 260),
('th-10', 'Cinephilic Elante Multiplex', 'Chandigarh', 'Industrial Area Phase 1, Chandigarh', 'IMAX 4K • Dolby Atmos', '1.5 km', 250, 450, 210),
('th-11', 'Cinephilic Sector 17 Cineplex', 'Chandigarh', 'City Centre, Sector 17, Chandigarh', '2D • Standard', '3.0 km', 220, 380, 180),
('th-12', 'Cinephilic Inorbit IMAX', 'Hyderabad', 'HITEC City, Madhapur, Hyderabad', 'IMAX Laser • Dolby Atmos', '2.8 km', 290, 500, 240),
('th-13', 'Cinephilic GVK One Luxe', 'Hyderabad', 'Road No 1, Banjara Hills, Hyderabad', '4DX • Dolby 7.1', '5.2 km', 310, 530, 250),
('th-14', 'Cinephilic Phoenix Marketcity', 'Pune', 'Viman Nagar, Nagar Road, Pune', 'IMAX 3D • Dolby Atmos', '2.0 km', 270, 470, 230),
('th-15', 'Cinephilic Westend Mall Cinema', 'Pune', 'Aundh, Pune', '4DX • Dolby 7.1', '4.5 km', 280, 490, 240);

-- Seed Sample Shows across movies & theatres for today and tomorrow
INSERT INTO shows (movie_id, theatre_id, screen_name, show_date, show_time, format, base_price, status) VALUES
(101, 'th-1', 'Screen 1 (IMAX)', CURDATE(), '10:30 AM', 'IMAX 2D', 280, 'AVAILABLE'),
(101, 'th-1', 'Screen 1 (IMAX)', CURDATE(), '02:15 PM', 'IMAX 2D', 300, 'FILLING_FAST'),
(101, 'th-1', 'Screen 1 (IMAX)', CURDATE(), '06:45 PM', 'IMAX 3D', 320, 'AVAILABLE'),
(101, 'th-1', 'Screen 1 (IMAX)', CURDATE(), '09:30 PM', 'Dolby Atmos', 320, 'AVAILABLE'),
(101, 'th-2', 'Screen 2 (4DX)', CURDATE(), '11:00 AM', '4DX', 320, 'AVAILABLE'),
(101, 'th-2', 'Screen 2 (4DX)', CURDATE(), '07:15 PM', '4DX', 350, 'AVAILABLE'),
(101, 'th-1', 'Screen 1 (IMAX)', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '10:30 AM', 'IMAX 2D', 280, 'AVAILABLE'),
(101, 'th-1', 'Screen 1 (IMAX)', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '06:45 PM', 'IMAX 3D', 320, 'AVAILABLE'),
(102, 'th-1', 'Screen 2', CURDATE(), '01:45 PM', '3D', 300, 'AVAILABLE'),
(102, 'th-2', 'Screen 1', CURDATE(), '03:30 PM', 'Dolby Atmos', 300, 'AVAILABLE'),
(103, 'th-1', 'Screen 3', CURDATE(), '05:15 PM', 'IMAX 2D', 290, 'AVAILABLE'),
(110, 'th-1', 'Screen 1 (IMAX)', CURDATE(), '08:30 PM', 'IMAX 3D', 320, 'AVAILABLE'),
(110, 'th-5', 'Screen 1 (IMAX)', CURDATE(), '06:30 PM', 'IMAX Laser', 350, 'AVAILABLE'),
(110, 'th-8', 'Screen 1 (IMAX)', CURDATE(), '06:00 PM', 'IMAX 3D', 300, 'AVAILABLE'),
(113, 'th-1', 'Screen 1 (IMAX)', CURDATE(), '11:00 PM', 'IMAX 3D', 350, 'AVAILABLE'),
(113, 'th-5', 'Screen 1 (IMAX)', CURDATE(), '09:45 PM', 'IMAX Laser', 380, 'AVAILABLE');
