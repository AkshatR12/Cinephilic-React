-- Expand Chandigarh multiplex options and update Chandigarh names cleanly (V6)

UPDATE theatres
SET name = 'Cinephilic PVR: Elante, Chandigarh',
    location = 'Elante Mall, Industrial Area Phase I, Chandigarh',
    format = 'IMAX 4K • Dolby Atmos'
WHERE id = 'th-10';

UPDATE theatres
SET name = 'Cinephilic PVR: City Centre IT Park, Chandigarh',
    location = 'DT City Centre Mall, IT Park, Manimajra, Chandigarh',
    format = '2D • Dolby 7.1'
WHERE id = 'th-11';

INSERT INTO theatres (id, name, city, location, format, distance_label, exec_price, vip_price, club_price) VALUES
('th-16', 'Cinephilic Cinepolis: Bestech Square, Mohali', 'Chandigarh', 'Sector 66, Bestech Business Tower, Mohali', '4DX • Dolby Atmos', '4.6 km', 270, 480, 220),
('th-17', 'Cinephilic Piccadilly Square, Sector 34', 'Chandigarh', 'Sub City Centre, Sector 34A, Chandigarh', '2D • Standard', '2.8 km', 210, 360, 180)
ON DUPLICATE KEY UPDATE
name = VALUES(name), location = VALUES(location), format = VALUES(format),
distance_label = VALUES(distance_label), exec_price = VALUES(exec_price), vip_price = VALUES(vip_price), club_price = VALUES(club_price);
