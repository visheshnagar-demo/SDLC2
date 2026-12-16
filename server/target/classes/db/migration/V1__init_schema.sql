-- V1__init_schema.sql
-- Digital Identity Verification Schema

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone_number VARCHAR(50),
    role VARCHAR(50) NOT NULL DEFAULT 'CUSTOMER',
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS verification_applications (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    external_reference_id VARCHAR(255),
    status VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    risk_score DOUBLE PRECISION,
    risk_tier VARCHAR(50),
    assigned_officer_id UUID,
    decision_reason TEXT,
    decided_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_app_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_app_officer FOREIGN KEY (assigned_officer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS identity_documents (
    id UUID PRIMARY KEY,
    application_id UUID NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    document_number_encrypted TEXT NOT NULL,
    document_number_hash VARCHAR(255) NOT NULL,
    issuing_country VARCHAR(10) NOT NULL,
    expiry_date DATE,
    storage_path_front VARCHAR(512) NOT NULL,
    storage_path_back VARCHAR(512),
    ocr_raw_payload_encrypted TEXT,
    ocr_confidence DOUBLE PRECISION,
    mrz_valid BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_doc_app FOREIGN KEY (application_id) REFERENCES verification_applications(id)
);

CREATE TABLE IF NOT EXISTS biometric_verifications (
    id UUID PRIMARY KEY,
    application_id UUID NOT NULL,
    selfie_storage_path VARCHAR(512) NOT NULL,
    liveness_score DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    liveness_passed BOOLEAN NOT NULL DEFAULT false,
    facial_match_score DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    facial_match_passed BOOLEAN NOT NULL DEFAULT false,
    anti_spoofing_flags TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bio_app FOREIGN KEY (application_id) REFERENCES verification_applications(id)
);

CREATE TABLE IF NOT EXISTS partner_webhooks (
    id UUID PRIMARY KEY,
    partner_id UUID NOT NULL,
    target_url VARCHAR(512) NOT NULL,
    secret_key_hash VARCHAR(255) NOT NULL,
    event_types TEXT NOT NULL DEFAULT '[]',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_webhook_partner FOREIGN KEY (partner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY,
    event_timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actor_id UUID,
    actor_email VARCHAR(255),
    actor_role VARCHAR(50),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    payload_before TEXT,
    payload_after TEXT,
    previous_hash VARCHAR(64) NOT NULL,
    current_hash VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS system_configurations (
    config_key VARCHAR(100) PRIMARY KEY,
    config_value TEXT NOT NULL,
    description TEXT,
    updated_by UUID,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_config_user FOREIGN KEY (updated_by) REFERENCES users(id)
);
