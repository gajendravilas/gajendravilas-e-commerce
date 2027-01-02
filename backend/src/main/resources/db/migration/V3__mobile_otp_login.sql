-- ============================================================================
-- Gajendra Vilas E-Commerce Platform — V3 Mobile Number + OTP Login
-- ============================================================================

CREATE TABLE otp_verifications (
    id UUID PRIMARY KEY,
    phone VARCHAR(25) NOT NULL,
    otp_hash VARCHAR(128) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_otp_verifications_phone ON otp_verifications(phone, created_at DESC);
