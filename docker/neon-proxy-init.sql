-- The local Neon proxy checks this table for endpoint IP allowlists.
CREATE SCHEMA IF NOT EXISTS neon_control_plane;
CREATE TABLE IF NOT EXISTS neon_control_plane.endpoints (
    endpoint_id text PRIMARY KEY,
    allowed_ips text
);
