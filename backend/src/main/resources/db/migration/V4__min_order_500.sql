-- ============================================================================
-- Gajendra Vilas E-Commerce Platform — V4 Enforce Rs. 500 Minimum Order Value
-- ============================================================================

UPDATE application_settings
SET setting_value = '500.00',
    description = 'Minimum order subtotal (Rs. 500) required to place an order',
    updated_at = CURRENT_TIMESTAMP
WHERE setting_key = 'checkout.min_order_amount';

UPDATE delivery_zones
SET min_order_amount = 500.00,
    updated_at = CURRENT_TIMESTAMP
WHERE min_order_amount < 500.00;
