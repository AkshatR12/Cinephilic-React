-- Remove 'Cinephilic ' prefix from theatre names (V7)

UPDATE theatres
SET name = TRIM(SUBSTRING(name, LENGTH('Cinephilic ') + 1))
WHERE name LIKE 'Cinephilic %';
