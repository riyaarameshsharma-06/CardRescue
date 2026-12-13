
-- CardRescue V2
-- Database Schema
-- Designed by Riya Sharma
-- Synthetic data only
-- SQLite-compatible schema

PRAGMA foreign_keys = ON;

-- 1. Customer Master

CREATE TABLE customers (
    customer_id VARCHAR(10) PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    market VARCHAR(10) NOT NULL
        CHECK (market IN ('India', 'UAE')),
    relationship_start_date DATE NOT NULL,
    customer_status VARCHAR(20) NOT NULL
);

-- 2. Card Master

CREATE TABLE cards (
    card_id VARCHAR(15) PRIMARY KEY,
    customer_id VARCHAR(10) NOT NULL,
    card_type VARCHAR(30) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    credit_limit DECIMAL(12,2) NOT NULL,
    annual_fee DECIMAL(12,2) NOT NULL,
    issuance_date DATE NOT NULL,
    outstanding_balance DECIMAL(12,2) NOT NULL,
    repayment_status VARCHAR(30) NOT NULL,
    card_status VARCHAR(20) NOT NULL,
    FOREIGN KEY (customer_id)
        REFERENCES customers(customer_id)
);

-- 3. Transaction History

CREATE TABLE transactions (
    transaction_id VARCHAR(20) PRIMARY KEY,
    card_id VARCHAR(15) NOT NULL,
    transaction_date DATE NOT NULL,
    billing_cycle VARCHAR(7) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    merchant_category VARCHAR(50),
    transaction_type VARCHAR(30) NOT NULL,
    transaction_location VARCHAR(20),
    transaction_status VARCHAR(20) NOT NULL,
    original_transaction_id VARCHAR(20),
    FOREIGN KEY (card_id)
        REFERENCES cards(card_id),
    FOREIGN KEY (original_transaction_id)
        REFERENCES transactions(transaction_id)
);

-- 4. Customer Financials

CREATE TABLE customer_financials (
    card_id VARCHAR(15) PRIMARY KEY,
    assessment_date DATE NOT NULL,
    net_transaction_revenue_rate DECIMAL(5,2),
    annual_interest_income DECIMAL(12,2),
    other_annual_fee_income DECIMAL(12,2),
    annual_reward_cost DECIMAL(12,2),
    annual_servicing_cost DECIMAL(12,2),
    annual_funding_cost DECIMAL(12,2),
    expected_credit_loss DECIMAL(12,2),
    expected_fraud_loss DECIMAL(12,2),
    FOREIGN KEY (card_id)
        REFERENCES cards(card_id)
);

-- 5. Offer Catalogue

CREATE TABLE offer_catalogue (
    offer_id VARCHAR(15) PRIMARY KEY,
    offer_name VARCHAR(100) NOT NULL,
    offer_type VARCHAR(30) NOT NULL,
    market VARCHAR(10) NOT NULL,
    applicable_reason VARCHAR(50),
    waiver_percentage DECIMAL(5,2),
    fixed_offer_cost DECIMAL(12,2),
    offer_status VARCHAR(20) NOT NULL
);

-- 6. Retention History

CREATE TABLE retention_history (
    history_id VARCHAR(20) PRIMARY KEY,
    customer_id VARCHAR(10) NOT NULL,
    offer_id VARCHAR(15) NOT NULL,
    offer_date DATE NOT NULL,
    offer_value DECIMAL(12,2),
    acceptance_status VARCHAR(20),
    fulfilment_status VARCHAR(20),
    fulfilment_date DATE,
    FOREIGN KEY (customer_id)
        REFERENCES customers(customer_id),
    FOREIGN KEY (offer_id)
        REFERENCES offer_catalogue(offer_id)
);

-- 7. Business Configuration

CREATE TABLE business_configuration (
    market VARCHAR(10) PRIMARY KEY,
    currency VARCHAR(3) NOT NULL,
    fixed_minimum_contribution DECIMAL(12,2),
    contribution_protection_pct DECIMAL(5,2),
    cooling_period_months INT,
    high_value_threshold DECIMAL(12,2),
    medium_value_threshold DECIMAL(12,2),
    highly_active_txn_threshold INT,
    active_txn_threshold INT,
    dormant_days INT,
    spend_lookback_months INT
);

-- 8. Retention Assumptions

CREATE TABLE retention_assumptions (
    assumption_id VARCHAR(15) PRIMARY KEY,
    market VARCHAR(10) NOT NULL,
    customer_segment VARCHAR(30),
    cancellation_reason VARCHAR(50),
    offer_id VARCHAR(15) NOT NULL,
    baseline_retention_pct DECIMAL(5,2),
    offer_retention_pct DECIMAL(5,2),
    FOREIGN KEY (offer_id)
        REFERENCES offer_catalogue(offer_id)
);

-- 9. Decision History

CREATE TABLE decision_history (
    assessment_id VARCHAR(20) PRIMARY KEY,
    customer_id VARCHAR(10) NOT NULL,
    assessment_date DATE NOT NULL,
    cancellation_reason VARCHAR(50),
    annual_contribution DECIMAL(12,2),
    minimum_contribution DECIMAL(12,2),
    recommended_offer_id VARCHAR(15),
    offer_cost DECIMAL(12,2),
    post_offer_contribution DECIMAL(12,2),
    incremental_retention_value DECIMAL(12,2),
    recommended_action VARCHAR(100),
    customer_decision VARCHAR(30),
    FOREIGN KEY (customer_id)
        REFERENCES customers(customer_id),
    FOREIGN KEY (recommended_offer_id)
        REFERENCES offer_catalogue(offer_id)
);
