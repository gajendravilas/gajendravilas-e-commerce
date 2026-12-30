-- ============================================================================
-- Gajendra Vilas E-Commerce Platform — V2 Official Brand & Configurable Defaults
-- All official brand copy, 4 Virudhunagar stores, logo/media URLs, and reviews
-- are sourced directly from https://www.gajendravilas.com/.
-- Configurable pilot catalog items can be edited or replaced in /admin.
-- ============================================================================

-- 1. Roles
INSERT INTO roles (id, name, description) VALUES
('11111111-1111-1111-1111-111111111101', 'SUPER_ADMIN', 'Full platform control including security and system settings'),
('11111111-1111-1111-1111-111111111102', 'ADMIN', 'Storefront, catalog, order, customer, coupon and content administration'),
('11111111-1111-1111-1111-111111111103', 'STORE_MANAGER', 'Branch operations, pickup fulfillment and delivery slots'),
('11111111-1111-1111-1111-111111111104', 'INVENTORY_MANAGER', 'Variant stock tracking, adjustments and low-stock management'),
('11111111-1111-1111-1111-111111111105', 'ORDER_MANAGER', 'Order processing, dispatch, cancellation and refund workflows'),
('11111111-1111-1111-1111-111111111106', 'CUSTOMER', 'Registered shopping customer');

-- 2. Official Virudhunagar Store Locations (from https://www.gajendravilas.com/)
INSERT INTO stores (id, code, name, address_line1, address_line2, city, state, pincode, phone, opening_hours, google_maps_url, image_url, pickup_enabled, delivery_enabled, delivery_radius_km) VALUES
('22222222-2222-2222-2222-222222222201', 'VNR-VEILU', 'Near Veilukanthamman Kovil', '26/1, North, W Car St, Near Veilukanthamman Kovil', 'Virudhunagar', 'Virudhunagar', 'Tamil Nadu', '626001', '+91 73736 78666', 'Everyday: 9:00 AM - 9:30 PM', 'https://maps.app.goo.gl/2Z9nybBFeSLHof22A', 'https://www.gajendravilas.com/assets/stores/store-1.jpg', TRUE, TRUE, 15),
('22222222-2222-2222-2222-222222222202', 'VNR-KAASU', 'Kaasu Kadai Street', '40P, Kaasu Kadai Street, Sivagami Puram', 'Virudhunagar', 'Virudhunagar', 'Tamil Nadu', '626001', '+91 96266 07677', 'Everyday: 9:00 AM - 9:30 PM', 'https://maps.app.goo.gl/JjGcjdxbZFchJENC9', 'https://www.gajendravilas.com/assets/stores/store-2.jpg', TRUE, TRUE, 15),
('22222222-2222-2222-2222-222222222203', 'VNR-MUNI', 'Municipal Office Road', '61/1, Municipal Office Road, Sivagami Puram', 'Virudhunagar', 'Virudhunagar', 'Tamil Nadu', '626001', '+91 96266 15577', 'Everyday: 9:00 AM - 9:30 PM', 'https://maps.app.goo.gl/qG9PZvQesaFpeLKb9', 'https://www.gajendravilas.com/assets/stores/store-3.jpg', TRUE, TRUE, 15),
('22222222-2222-2222-2222-222222222204', 'VNR-RLY', 'Railway Feeder Road', '311, Railway Feeder Road, Near Apsara Theatre, Sivagami Puram', 'Virudhunagar', 'Virudhunagar', 'Tamil Nadu', '626001', '+91 93459 60019', 'Everyday: 9:00 AM - 9:30 PM', 'https://maps.app.goo.gl/doQzT5qeyeYzr5Wk9', 'https://www.gajendravilas.com/assets/stores/store-4.jpg', TRUE, TRUE, 20);

-- 3. Categories (Editable & toggleable in /admin)
INSERT INTO categories (id, name, slug, group_name, tagline, description, image_url, display_order, is_active, is_featured) VALUES
('33333333-3333-3333-3333-333333333301', 'Halwa', 'halwa', 'Heritage Specials', 'Rich & Melt-in-Mouth', 'Slow-cooked wheat and ghee halwas prepared in traditional batches with pure cow ghee.', 'https://www.gajendravilas.com/assets/catalogue/halwa.png', 1, TRUE, TRUE),
('33333333-3333-3333-3333-333333333302', 'Milk Sweets', 'milk-sweets', 'Heritage Specials', 'Soft & Milky Goodness', 'Crafted daily from fresh cow milk with zero preservatives.', 'https://www.gajendravilas.com/assets/catalogue/milk_sweets.png', 2, TRUE, TRUE),
('33333333-3333-3333-3333-333333333303', 'Ghee Sweets', 'ghee-sweets', 'Heritage Specials', 'Pure Ghee Richness', 'Woodfired Mysore Pak and heritage ghee confections made with pure cow ghee.', 'https://www.gajendravilas.com/assets/catalogue/ghee_sweets.png', 3, TRUE, TRUE),
('33333333-3333-3333-3333-333333333304', 'Cashew Sweets', 'cashew-sweets', 'Heritage Specials', 'Cashew-Rich Delights', 'Premium 100% cashew sweets handcrafted for celebrations and gifting.', 'https://www.gajendravilas.com/assets/catalogue/cashew_sweets.png', 4, TRUE, TRUE),
('33333333-3333-3333-3333-333333333305', 'Traditional Sweets', 'traditional-sweets', 'Classic Delights', 'Sweetness in Every Bite', 'Timeless Tamil classics including Laddu, Jilebi, Boondi and Barfi.', 'https://www.gajendravilas.com/assets/catalogue/laddu.png', 5, TRUE, TRUE),
('33333333-3333-3333-3333-333333333306', 'Bengali Sweets', 'bengali-sweets', 'Classic Delights', 'Delicate & Syrupy', 'Soft chhena-based Bengali delicacies made fresh in small batches.', 'https://www.gajendravilas.com/assets/catalogue/barfi.png', 6, TRUE, FALSE),
('33333333-3333-3333-3333-333333333307', 'Dry Fruit Sweets', 'dry-fruit-sweets', 'Arabian Treats', 'Nutty & Crispy Delight', 'Premium dry fruit bites, Baklava and Kunafa specialties.', 'https://www.gajendravilas.com/assets/catalogue/baklava.png', 7, TRUE, TRUE),
('33333333-3333-3333-3333-333333333308', 'Savouries', 'savouries', 'Crunchy Savories', 'Traditional Crunch', 'Iconic Virudhunagar Kara Sevu, Seeval and crunchy evening savouries.', 'https://www.gajendravilas.com/assets/catalogue/sevu_seeval.png', 8, TRUE, TRUE),
('33333333-3333-3333-3333-333333333309', 'Murukku', 'murukku', 'Crunchy Savories', 'Crunchy Traditional Bites', 'Handcrafted crispy murukku made with rice flour and roasted spices.', 'https://www.gajendravilas.com/assets/catalogue/murukku.png', 9, TRUE, TRUE),
('33333333-3333-3333-3333-333333333310', 'Mixtures', 'mixtures', 'Crunchy Savories', 'Crunchy & Spicy', 'Authentic South Indian spicy mixtures and snack blends.', 'https://www.gajendravilas.com/assets/catalogue/mixer.png', 10, TRUE, TRUE),
('33333333-3333-3333-3333-333333333311', 'Bakery Products', 'bakery-products', 'Classic Delights', 'Daily Fresh', 'Freshly baked biscuits, buns and everyday tea-time treats.', 'https://www.gajendravilas.com/assets/catalogue/everyday_bites.png', 11, TRUE, FALSE),
('33333333-3333-3333-3333-333333333312', 'Gift Boxes', 'gift-boxes', 'Premium Gifting', 'Curated Heritage Hampers', 'Elegant assorted sweet and savoury gift boxes for weddings and corporate gifting.', 'https://www.gajendravilas.com/assets/catalogue/kunafa.png', 12, TRUE, TRUE),
('33333333-3333-3333-3333-333333333313', 'Festival Specials', 'festival-specials', 'Seasonal Celebrations', 'Festive Delights', 'Special seasonal sweets and savouries crafted for Deepavali, Pongal and family festivals.', 'https://www.gajendravilas.com/assets/catalogue/jilebi.png', 13, TRUE, TRUE);

-- 4. Master Ingredients
INSERT INTO ingredients (id, name, is_allergen) VALUES
('44444444-4444-4444-4444-444444444401', 'Pure Cow Ghee', TRUE),
('44444444-4444-4444-4444-444444444402', 'Fresh Cow Milk', TRUE),
('44444444-4444-4444-4444-444444444403', 'Cashew Nuts', TRUE),
('44444444-4444-4444-4444-444444444404', 'Wheat Flour', TRUE),
('44444444-4444-4444-4444-444444444405', 'Besan (Gram Flour)', FALSE),
('44444444-4444-4444-4444-444444444406', 'Rice Flour', FALSE),
('44444444-4444-4444-4444-444444444407', 'Cane Sugar', FALSE),
('44444444-4444-4444-4444-444444444408', 'Cardamom', FALSE),
('44444444-4444-4444-4444-444444444409', 'Pistachios & Almonds', TRUE),
('44444444-4444-4444-4444-444444444410', 'Black Pepper & Spices', FALSE);

-- 5. Initial Configurable Catalog (Prices & stock are configurable via /admin; store.gajendravilas.com was offline during build)
INSERT INTO products (id, category_id, name, slug, short_description, description, allergen_info, shelf_life_days, shelf_life_note, storage_instructions, is_perishable, same_day_delivery_eligible, is_featured, is_best_seller, is_festival_special, is_gift_hamper, average_rating, review_count) VALUES
('55555555-5555-5555-5555-555555555501', '33333333-3333-3333-3333-333333333301', 'Tirunelveli Wheat Halwa', 'tirunelveli-wheat-halwa', 'Slow-cooked glossy wheat halwa crafted with pure cow ghee and roasted cashews.', 'Prepared daily in traditional batches using soaked samba wheat milk, cane sugar, and pure cow ghee for our signature melt-in-mouth texture.', 'Contains Wheat (Gluten), Dairy (Ghee), and Tree Nuts (Cashews).', 10, 'Best consumed within 10 days', 'Store in a cool, dry airtight container. Warm gently for 15 seconds before serving.', TRUE, TRUE, TRUE, TRUE, TRUE, FALSE, 5.00, 1),
('55555555-5555-5555-5555-555555555502', '33333333-3333-3333-3333-333333333303', 'Special Ghee Mysore Pak', 'special-ghee-mysore-pak', 'Soft, rich woodfired Mysore Pak dripping with pure cow ghee.', 'Our heritage Virudhunagar recipe since 1978 — roasted gram flour folded slowly with hot pure cow ghee until velvety and aromatic.', 'Contains Dairy (Pure Cow Ghee).', 12, 'Best consumed within 12 days', 'Store in an airtight container at room temperature away from moisture.', TRUE, TRUE, TRUE, TRUE, TRUE, FALSE, 5.00, 1),
('55555555-5555-5555-5555-555555555503', '33333333-3333-3333-3333-333333333304', 'Royal Kaju Katli', 'royal-kaju-katli', 'Smooth diamond-cut 100% premium cashew fudge with delicate cardamom.', 'Stone-ground whole Goan cashews cooked to a silky ribbon consistency with minimal sugar and zero preservatives.', 'Contains Tree Nuts (Cashews).', 15, 'Best consumed within 15 days', 'Keep sealed in a cool dry place. Refrigerate in warm climates.', TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, 5.00, 0),
('55555555-5555-5555-5555-555555555504', '33333333-3333-3333-3333-333333333308', 'Virudhunagar Kara Sevu', 'virudhunagar-kara-sevu', 'Iconic Virudhunagar pepper-spiced crunchy gram flour savoury.', 'A signature Virudhunagar snack seasoned with freshly crushed black pepper, garlic notes, and pure cold-pressed oil.', 'Prepared in a facility that handles nuts and gluten.', 25, 'Best consumed within 25 days', 'Store in an airtight jar to retain signature crunch.', FALSE, TRUE, TRUE, TRUE, FALSE, FALSE, 5.00, 1),
('55555555-5555-5555-5555-555555555505', '33333333-3333-3333-3333-333333333302', 'Fresh Milk Palkova', 'fresh-milk-palkova', 'Slow-reduced fresh cow milk fudge with rich caramelized aroma.', 'Simmered patiently from farm-fresh cow milk with a touch of cane sugar and zero artificial thickeners.', 'Contains Dairy (Milk).', 7, 'Best consumed within 7 days', 'Refrigerate upon arrival and bring to room temperature before enjoying.', TRUE, TRUE, TRUE, FALSE, FALSE, FALSE, 0.00, 0),
('55555555-5555-5555-5555-555555555506', '33333333-3333-3333-3333-333333333307', 'Assorted Pistachio Baklava', 'assorted-pistachio-baklava', 'Crisp layered filo pastry filled with roasted pistachios, cashews and honey syrup.', 'Part of our signature Arabian Treats collection — delicate golden filo sheets layered with roasted nuts.', 'Contains Wheat (Gluten), Dairy (Ghee), and Tree Nuts (Pistachios, Cashews).', 15, 'Best consumed within 15 days', 'Store in a cool, dry place. Do not refrigerate to keep pastry crisp.', FALSE, TRUE, TRUE, TRUE, TRUE, TRUE, 0.00, 0),
('55555555-5555-5555-5555-555555555507', '33333333-3333-3333-3333-333333333309', 'Handcrafted Butter Murukku', 'handcrafted-butter-murukku', 'Light, airy, melt-in-mouth rice flour murukku made with fresh butter.', 'Hand-pressed in small batches using roasted rice flour, urad dal flour, cumin, and fresh farm butter.', 'Contains Dairy (Butter).', 25, 'Best consumed within 25 days', 'Keep tightly sealed in an airtight container.', FALSE, TRUE, FALSE, TRUE, FALSE, FALSE, 0.00, 0),
('55555555-5555-5555-5555-555555555508', '33333333-3333-3333-3333-333333333312', 'Heritage Royal Gift Box', 'heritage-royal-gift-box', 'Curated 1kg assortment of Ghee Mysore Pak, Kaju Katli, Halwa & Dry Fruit Sweets.', 'Presented in an elegant Gajendra Vilas heritage keepsake box, ideal for weddings, Deepavali and corporate gifting.', 'Contains Dairy, Wheat, and Tree Nuts.', 10, 'Best consumed within 10 days', 'Store in a cool, dry place away from direct sunlight.', TRUE, TRUE, TRUE, FALSE, TRUE, TRUE, 0.00, 0),
('55555555-5555-5555-5555-555555555509', '33333333-3333-3333-3333-333333333305', 'Special Motichoor Laddu', 'special-motichoor-laddu', 'Fine golden boondi pearls steeped in saffron syrup and studded with cashews.', 'Prepared with pure cow ghee, cardamom, and melon seeds for every auspicious celebration.', 'Contains Dairy (Ghee) and Tree Nuts (Cashews).', 7, 'Best consumed within 7 days', 'Store in a cool dry place or refrigerate for extended freshness.', TRUE, TRUE, FALSE, TRUE, TRUE, FALSE, 0.00, 0),
('55555555-5555-5555-5555-555555555510', '33333333-3333-3333-3333-333333333310', 'Madras Special Mixture', 'madras-special-mixture', 'Classic spicy South Indian mixture with roasted peanuts, curry leaves and cashews.', 'A savoury harmony of crispy omapodi, boondi, roasted gram, peanuts and fragrant curry leaves.', 'Contains Peanuts and Tree Nuts (Cashews).', 30, 'Best consumed within 30 days', 'Store in an airtight container.', FALSE, TRUE, FALSE, FALSE, FALSE, FALSE, 0.00, 0);

-- 6. Product Images (using official gajendravilas.com catalogue photography)
INSERT INTO product_images (id, product_id, image_url, alt_text, is_primary, display_order) VALUES
('66666666-6666-6666-6666-666666666601', '55555555-5555-5555-5555-555555555501', 'https://www.gajendravilas.com/assets/catalogue/halwa.png', 'Tirunelveli Wheat Halwa', TRUE, 1),
('66666666-6666-6666-6666-666666666602', '55555555-5555-5555-5555-555555555502', 'https://www.gajendravilas.com/assets/catalogue/ghee_sweets.png', 'Special Ghee Mysore Pak', TRUE, 1),
('66666666-6666-6666-6666-666666666603', '55555555-5555-5555-5555-555555555503', 'https://www.gajendravilas.com/assets/catalogue/cashew_sweets.png', 'Royal Kaju Katli', TRUE, 1),
('66666666-6666-6666-6666-666666666604', '55555555-5555-5555-5555-555555555504', 'https://www.gajendravilas.com/assets/catalogue/sevu_seeval.png', 'Virudhunagar Kara Sevu', TRUE, 1),
('66666666-6666-6666-6666-666666666605', '55555555-5555-5555-5555-555555555505', 'https://www.gajendravilas.com/assets/catalogue/milk_sweets.png', 'Fresh Milk Palkova', TRUE, 1),
('66666666-6666-6666-6666-666666666606', '55555555-5555-5555-5555-555555555506', 'https://www.gajendravilas.com/assets/catalogue/baklava.png', 'Assorted Pistachio Baklava', TRUE, 1),
('66666666-6666-6666-6666-666666666607', '55555555-5555-5555-5555-555555555507', 'https://www.gajendravilas.com/assets/catalogue/murukku.png', 'Handcrafted Butter Murukku', TRUE, 1),
('66666666-6666-6666-6666-666666666608', '55555555-5555-5555-5555-555555555508', 'https://www.gajendravilas.com/assets/catalogue/kunafa.png', 'Heritage Royal Gift Box', TRUE, 1),
('66666666-6666-6666-6666-666666666609', '55555555-5555-5555-5555-555555555509', 'https://www.gajendravilas.com/assets/catalogue/laddu.png', 'Special Motichoor Laddu', TRUE, 1),
('66666666-6666-6666-6666-666666666610', '55555555-5555-5555-5555-555555555510', 'https://www.gajendravilas.com/assets/catalogue/mixer.png', 'Madras Special Mixture', TRUE, 1);

-- 7. Product Variants (Configurable weights — not all sweets share identical weights)
INSERT INTO product_variants (id, product_id, sku, label, weight_grams, mrp, selling_price, tax_percent, is_default, display_order) VALUES
('77777777-7777-7777-7777-777777777701', '55555555-5555-5555-5555-555555555501', 'GV-HLW-250', '250g', 250, 210.00, 195.00, 5.00, TRUE, 1),
('77777777-7777-7777-7777-777777777702', '55555555-5555-5555-5555-555555555501', 'GV-HLW-500', '500g', 500, 410.00, 380.00, 5.00, FALSE, 2),
('77777777-7777-7777-7777-777777777703', '55555555-5555-5555-5555-555555555501', 'GV-HLW-1000', '1kg', 1000, 800.00, 740.00, 5.00, FALSE, 3),

('77777777-7777-7777-7777-777777777704', '55555555-5555-5555-5555-555555555502', 'GV-MPK-250', '250g', 250, 240.00, 220.00, 5.00, TRUE, 1),
('77777777-7777-7777-7777-777777777705', '55555555-5555-5555-5555-555555555502', 'GV-MPK-500', '500g', 500, 460.00, 430.00, 5.00, FALSE, 2),
('77777777-7777-7777-7777-777777777706', '55555555-5555-5555-5555-555555555502', 'GV-MPK-1000', '1kg', 1000, 900.00, 840.00, 5.00, FALSE, 3),

('77777777-7777-7777-7777-777777777707', '55555555-5555-5555-5555-555555555503', 'GV-KJK-250', '250g', 250, 340.00, 315.00, 5.00, TRUE, 1),
('77777777-7777-7777-7777-777777777708', '55555555-5555-5555-5555-555555555503', 'GV-KJK-500', '500g', 500, 660.00, 610.00, 5.00, FALSE, 2),
('77777777-7777-7777-7777-777777777709', '55555555-5555-5555-5555-555555555503', 'GV-KJK-1000', '1kg', 1000, 1280.00, 1190.00, 5.00, FALSE, 3),

('77777777-7777-7777-7777-777777777710', '55555555-5555-5555-5555-555555555504', 'GV-KSV-250', '250g', 250, 140.00, 130.00, 5.00, TRUE, 1),
('77777777-7777-7777-7777-777777777711', '55555555-5555-5555-5555-555555555504', 'GV-KSV-500', '500g', 500, 270.00, 250.00, 5.00, FALSE, 2),

('77777777-7777-7777-7777-777777777712', '55555555-5555-5555-5555-555555555505', 'GV-PLK-250', '250g', 250, 210.00, 195.00, 5.00, TRUE, 1),
('77777777-7777-7777-7777-777777777713', '55555555-5555-5555-5555-555555555505', 'GV-PLK-500', '500g', 500, 410.00, 380.00, 5.00, FALSE, 2),

('77777777-7777-7777-7777-777777777714', '55555555-5555-5555-5555-555555555506', 'GV-BKL-250', '250g Box', 250, 450.00, 420.00, 5.00, TRUE, 1),
('77777777-7777-7777-7777-777777777715', '55555555-5555-5555-5555-555555555506', 'GV-BKL-500', '500g Gift Box', 500, 880.00, 810.00, 5.00, FALSE, 2),

('77777777-7777-7777-7777-777777777716', '55555555-5555-5555-5555-555555555507', 'GV-MRK-250', '250g', 250, 145.00, 135.00, 5.00, TRUE, 1),
('77777777-7777-7777-7777-777777777717', '55555555-5555-5555-5555-555555555507', 'GV-MRK-500', '500g', 500, 280.00, 260.00, 5.00, FALSE, 2),

('77777777-7777-7777-7777-777777777718', '55555555-5555-5555-5555-555555555508', 'GV-GFT-1000', '1kg Assorted Box', 1000, 1150.00, 1050.00, 5.00, TRUE, 1),

('77777777-7777-7777-7777-777777777719', '55555555-5555-5555-5555-555555555509', 'GV-LDU-250', '250g', 250, 190.00, 175.00, 5.00, TRUE, 1),
('77777777-7777-7777-7777-777777777720', '55555555-5555-5555-5555-555555555509', 'GV-LDU-500', '500g', 500, 360.00, 340.00, 5.00, FALSE, 2),

('77777777-7777-7777-7777-777777777721', '55555555-5555-5555-5555-555555555510', 'GV-MIX-250', '250g', 250, 135.00, 125.00, 5.00, TRUE, 1),
('77777777-7777-7777-7777-777777777722', '55555555-5555-5555-5555-555555555510', 'GV-MIX-500', '500g', 500, 260.00, 240.00, 5.00, FALSE, 2);

-- 8. Product Ingredients Mapping
INSERT INTO product_ingredients (product_id, ingredient_id, display_order) VALUES
('55555555-5555-5555-5555-555555555501', '44444444-4444-4444-4444-444444444404', 1),
('55555555-5555-5555-5555-555555555501', '44444444-4444-4444-4444-444444444401', 2),
('55555555-5555-5555-5555-555555555501', '44444444-4444-4444-4444-444444444407', 3),
('55555555-5555-5555-5555-555555555501', '44444444-4444-4444-4444-444444444403', 4),
('55555555-5555-5555-5555-555555555502', '44444444-4444-4444-4444-444444444405', 1),
('55555555-5555-5555-5555-555555555502', '44444444-4444-4444-4444-444444444401', 2),
('55555555-5555-5555-5555-555555555502', '44444444-4444-4444-4444-444444444407', 3),
('55555555-5555-5555-5555-555555555503', '44444444-4444-4444-4444-444444444403', 1),
('55555555-5555-5555-5555-555555555503', '44444444-4444-4444-4444-444444444407', 2),
('55555555-5555-5555-5555-555555555503', '44444444-4444-4444-4444-444444444408', 3),
('55555555-5555-5555-5555-555555555504', '44444444-4444-4444-4444-444444444405', 1),
('55555555-5555-5555-5555-555555555504', '44444444-4444-4444-4444-444444444406', 2),
('55555555-5555-5555-5555-555555555504', '44444444-4444-4444-4444-444444444410', 3);

-- 9. Inventory for Variants
INSERT INTO inventory (id, variant_id, stock_quantity, reserved_quantity, low_stock_threshold) VALUES
('88888888-8888-8888-8888-888888888801', '77777777-7777-7777-7777-777777777701', 50, 0, 10),
('88888888-8888-8888-8888-888888888802', '77777777-7777-7777-7777-777777777702', 40, 0, 8),
('88888888-8888-8888-8888-888888888803', '77777777-7777-7777-7777-777777777703', 25, 0, 5),
('88888888-8888-8888-8888-888888888804', '77777777-7777-7777-7777-777777777704', 60, 0, 10),
('88888888-8888-8888-8888-888888888805', '77777777-7777-7777-7777-777777777705', 45, 0, 8),
('88888888-8888-8888-8888-888888888806', '77777777-7777-7777-7777-777777777706', 30, 0, 5),
('88888888-8888-8888-8888-888888888807', '77777777-7777-7777-7777-777777777707', 40, 0, 10),
('88888888-8888-8888-8888-888888888808', '77777777-7777-7777-7777-777777777708', 35, 0, 8),
('88888888-8888-8888-8888-888888888809', '77777777-7777-7777-7777-777777777709', 20, 0, 5),
('88888888-8888-8888-8888-888888888810', '77777777-7777-7777-7777-777777777710', 80, 0, 15),
('88888888-8888-8888-8888-888888888811', '77777777-7777-7777-7777-777777777711', 60, 0, 12),
('88888888-8888-8888-8888-888888888812', '77777777-7777-7777-7777-777777777712', 35, 0, 10),
('88888888-8888-8888-8888-888888888813', '77777777-7777-7777-7777-777777777713', 25, 0, 8),
('88888888-8888-8888-8888-888888888814', '77777777-7777-7777-7777-777777777714', 20, 0, 5),
('88888888-8888-8888-8888-888888888815', '77777777-7777-7777-7777-777777777715', 15, 0, 5),
('88888888-8888-8888-8888-888888888816', '77777777-7777-7777-7777-777777777716', 50, 0, 10),
('88888888-8888-8888-8888-888888888817', '77777777-7777-7777-7777-777777777717', 40, 0, 10),
('88888888-8888-8888-8888-888888888818', '77777777-7777-7777-7777-777777777718', 25, 0, 5),
('88888888-8888-8888-8888-888888888819', '77777777-7777-7777-7777-777777777719', 45, 0, 10),
('88888888-8888-8888-8888-888888888820', '77777777-7777-7777-7777-777777777720', 30, 0, 8),
('88888888-8888-8888-8888-888888888821', '77777777-7777-7777-7777-777777777721', 70, 0, 15),
('88888888-8888-8888-8888-888888888822', '77777777-7777-7777-7777-777777777722', 55, 0, 12);

-- 10. Delivery Zones (Configurable via /admin)
INSERT INTO delivery_zones (id, store_id, pincode, area_name, city, state, min_order_amount, delivery_fee, free_delivery_threshold, estimated_days, same_day_available, cod_available) VALUES
('99999999-9999-9999-9999-999999999901', '22222222-2222-2222-2222-222222222204', '626001', 'Virudhunagar Town', 'Virudhunagar', 'Tamil Nadu', 150.00, 30.00, 500.00, 0, TRUE, TRUE),
('99999999-9999-9999-9999-999999999902', '22222222-2222-2222-2222-222222222204', '626002', 'Virudhunagar Industrial Estate', 'Virudhunagar', 'Tamil Nadu', 150.00, 40.00, 600.00, 0, TRUE, TRUE),
('99999999-9999-9999-9999-999999999903', '22222222-2222-2222-2222-222222222204', '625001', 'Madurai Central', 'Madurai', 'Tamil Nadu', 300.00, 60.00, 999.00, 1, FALSE, TRUE),
('99999999-9999-9999-9999-999999999904', '22222222-2222-2222-2222-222222222204', '600001', 'Chennai', 'Chennai', 'Tamil Nadu', 400.00, 80.00, 1499.00, 2, FALSE, FALSE),
('99999999-9999-9999-9999-999999999905', '22222222-2222-2222-2222-222222222204', '641001', 'Coimbatore', 'Coimbatore', 'Tamil Nadu', 400.00, 80.00, 1499.00, 2, FALSE, FALSE);

-- 11. Delivery Slots (Configurable via /admin)
INSERT INTO delivery_slots (id, store_id, label, start_time, end_time, cutoff_hours_before, max_orders) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01', '22222222-2222-2222-2222-222222222204', 'Morning (10:00 AM - 1:00 PM)', '10:00:00', '13:00:00', 2, 40),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa02', '22222222-2222-2222-2222-222222222204', 'Afternoon (2:00 PM - 5:00 PM)', '14:00:00', '17:00:00', 2, 40),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa03', '22222222-2222-2222-2222-222222222204', 'Evening (5:30 PM - 8:30 PM)', '17:30:00', '20:30:00', 2, 50);

-- 12. Welcome Coupon (Configurable via /admin)
INSERT INTO coupons (id, code, description, discount_type, discount_value, min_order_value, max_discount_amount, starts_at, expires_at, usage_limit, per_customer_limit, is_active) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb01', 'GV1978', '10% off on your heritage sweet order above Rs. 500', 'PERCENTAGE', 10.00, 500.00, 250.00, '2025-01-01T00:00:00Z', '2028-12-31T23:59:59Z', 5000, 2, TRUE);

-- 13. Real Customer Reviews (verbatim from https://www.gajendravilas.com/)
INSERT INTO product_reviews (id, product_id, reviewer_name, reviewer_location, rating, title, comment, is_verified_purchase, is_approved) VALUES
('cccccccc-cccc-cccc-cccc-cccccccccc01', '55555555-5555-5555-5555-555555555501', 'Karuppiah Gurusamy', 'Virudhunagar', 5, 'Authentic Virudhunagar Taste', 'One of the best sweet stalls in town. Mysore Pak, Halwa, and Kara Sevu are all delicious. Conveniently located near Mariamman temple.', TRUE, TRUE),
('cccccccc-cccc-cccc-cccc-cccccccccc02', '55555555-5555-5555-5555-555555555502', 'Ramesh Kannan', 'Virudhunagar', 5, 'Top Quality Sweets & Savouries', 'No. 1 sweet stall in Virudhunagar. Sweets, savouries, and bakery items are prepared with top quality.', TRUE, TRUE),
('cccccccc-cccc-cccc-cccc-cccccccccc03', '55555555-5555-5555-5555-555555555504', 'Dinesh M', 'Virudhunagar', 5, 'Finest Sweet Shop', 'Best sweets, snacks & bakery items! Truly one of the finest sweet shops in Virudhunagar.', TRUE, TRUE);

-- 14. Homepage Banners (CMS-managed via /admin)
INSERT INTO homepage_banners (id, slot, eyebrow, title, subtitle, cta_label, cta_link, image_url, display_order, is_active) VALUES
('dddddddd-dddd-dddd-dddd-dddddddddd01', 'HERO', 'VIRUDHUNAGAR • SINCE 1978', 'Since 1978 – The Traditional Taste of Sweets & Snacks', 'Born in Virudhunagar. Loved Everywhere. Handcrafted daily with pure cow ghee and zero preservatives.', 'Shop Now', '/products', 'https://www.gajendravilas.com/assets/hero_food_composition.jpg', 1, TRUE),
('dddddddd-dddd-dddd-dddd-dddddddddd02', 'HERO', 'PURE COW GHEE HERITAGE', 'Woodfired Heritage Sweets & Festive Hampers', 'Authentic recipes passed down through generations near the historic Old Mariamman Temple.', 'Explore Our Collection', '/products?category=ghee-sweets', 'https://www.gajendravilas.com/assets/storefront_exterior.jpg', 2, TRUE),
('dddddddd-dddd-dddd-dddd-dddddddddd03', 'FEATURED_COLLECTION', 'HERITAGE SPECIALS', 'Pure Cow Ghee Sweets & Halwa', 'Slow-cooked in traditional batches for melt-in-mouth perfection.', 'Shop Ghee Sweets', '/products?category=ghee-sweets', 'https://www.gajendravilas.com/assets/catalogue/ghee_sweets.png', 1, TRUE),
('dddddddd-dddd-dddd-dddd-dddddddddd04', 'FEATURED_COLLECTION', 'PREMIUM GIFTING', 'Royal Festive & Wedding Hampers', 'Curated sweet and savoury boxes for family milestones and corporate gifting.', 'Explore Gift Boxes', '/products?category=gift-boxes', 'https://www.gajendravilas.com/assets/catalogue/baklava.png', 2, TRUE);

-- 15. Application Settings (Configurable via /admin)
INSERT INTO application_settings (setting_key, setting_value, value_type, category, description) VALUES
('brand.name', 'Gajendra Vilas – Raja Sweets & Snacks', 'STRING', 'BRAND', 'Official business display name'),
('brand.established_year', '1978', 'STRING', 'BRAND', 'Year established in Virudhunagar'),
('brand.logo_url', 'https://www.gajendravilas.com/assets/logo.png', 'STRING', 'BRAND', 'Official logo URL'),
('brand.announcement_bar', 'Freshly Prepared Daily in Virudhunagar • Free Local Delivery Above ₹500 • Use Code GV1978', 'STRING', 'CMS', 'Top storefront announcement banner'),
('brand.whatsapp_number', '+91 93459 60019', 'STRING', 'CONTACT', 'Primary phone and WhatsApp contact'),
('brand.whatsapp_url', 'https://api.ownchat.app/qr-code/redirect/ksp7VEymdB', 'STRING', 'CONTACT', 'Official WhatsApp chat redirect'),
('brand.head_office_address', '40P, Keelakadai Street, Virudhunagar, Tamilnadu - 626001', 'STRING', 'CONTACT', 'Registered head office address'),
('brand.instagram_url', 'https://www.instagram.com/gajendravilas.in', 'STRING', 'SOCIAL', 'Official Instagram profile'),
('brand.facebook_url', 'https://www.facebook.com/share/1EgQY5n74m/', 'STRING', 'SOCIAL', 'Official Facebook page'),
('checkout.cod_enabled', 'true', 'BOOLEAN', 'CHECKOUT', 'Enable Cash on Delivery payment option'),
('checkout.default_delivery_fee', '60.00', 'DECIMAL', 'DELIVERY', 'Fallback delivery charge for serviceable orders'),
('checkout.free_delivery_threshold', '999.00', 'DECIMAL', 'DELIVERY', 'Fallback order value for free delivery'),
('checkout.min_order_amount', '150.00', 'DECIMAL', 'DELIVERY', 'Minimum order subtotal required for delivery'),
('checkout.promo_code', 'GV1978', 'STRING', 'CMS', 'Highlighted homepage promo code'),
('checkout.promo_headline', 'Get 10% Off on your heritage order', 'STRING', 'CMS', 'Homepage special offer headline');
