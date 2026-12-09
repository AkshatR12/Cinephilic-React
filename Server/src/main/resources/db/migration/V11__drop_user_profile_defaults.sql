-- Drop legacy default values on optional user profile columns (V11)

ALTER TABLE users
    ALTER COLUMN city DROP DEFAULT,
    ALTER COLUMN gender DROP DEFAULT,
    ALTER COLUMN marital_status DROP DEFAULT,
    ALTER COLUMN preferred_language DROP DEFAULT,
    ALTER COLUMN preferred_format DROP DEFAULT;
