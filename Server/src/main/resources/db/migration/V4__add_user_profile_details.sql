-- Add BookMyShow-style personal, address, and cinema preference fields to users (V4)

ALTER TABLE users
    ADD COLUMN marital_status VARCHAR(30) DEFAULT 'Single',
    ADD COLUMN address_line VARCHAR(255),
    ADD COLUMN landmark VARCHAR(150),
    ADD COLUMN pincode VARCHAR(12),
    ADD COLUMN state_name VARCHAR(80),
    ADD COLUMN preferred_language VARCHAR(80) DEFAULT 'Hindi',
    ADD COLUMN preferred_format VARCHAR(80) DEFAULT 'IMAX 3D',
    ADD COLUMN bio VARCHAR(300);
