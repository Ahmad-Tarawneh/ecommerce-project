-- Lab 8: SAMPLE order history for the analytics dashboard (Sep–Dec 2026).
-- The lab allows "your own test orders from Lab 6, or a sample dataset".
-- These 16 orders are clearly marked as sample data (shipping_address = 'Sample data for Lab 8')
-- and are spread over registered test customers so the KPIs and trends have something to show.
-- Remove them later with:
--   DELETE FROM order_item WHERE order_id IN (SELECT order_id FROM "order" WHERE shipping_address = 'Sample data for Lab 8');
--   DELETE FROM "order" WHERE shipping_address = 'Sample data for Lab 8';

DO $$
DECLARE
  custs uuid[] := ARRAY(SELECT id FROM auth.users ORDER BY created_at);
  new_id int;
  i int := 0;
  rec record;
BEGIN
  IF array_length(custs, 1) IS NULL THEN
    RAISE EXCEPTION 'Register at least one customer account first';
  END IF;

  FOR rec IN SELECT * FROM (VALUES
    ('2026-09-03 10:15'::timestamp, 'Delivered',  ARRAY[1, 2],       ARRAY[1, 1]),
    ('2026-09-12 18:40',            'Delivered',  ARRAY[17, 13],     ARRAY[1, 1]),
    ('2026-09-25 13:05',            'Delivered',  ARRAY[10, 12, 2],  ARRAY[1, 2, 1]),
    ('2026-10-02 09:30',            'Delivered',  ARRAY[8, 11],      ARRAY[1, 1]),
    ('2026-10-11 20:10',            'Delivered',  ARRAY[16],         ARRAY[1]),
    ('2026-10-19 16:45',            'Cancelled',  ARRAY[7],          ARRAY[1]),
    ('2026-10-28 11:20',            'Delivered',  ARRAY[5, 2, 15],   ARRAY[1, 1, 1]),
    ('2026-11-03 14:00',            'Delivered',  ARRAY[1, 13],      ARRAY[1, 2]),
    ('2026-11-09 19:25',            'Delivered',  ARRAY[18, 11],     ARRAY[2, 1]),
    ('2026-11-17 12:50',            'Delivered',  ARRAY[4],          ARRAY[1]),
    ('2026-11-24 17:35',            'Shipped',    ARRAY[8, 10, 2],   ARRAY[1, 1, 2]),
    ('2026-11-29 21:05',            'Shipped',    ARRAY[17, 13],     ARRAY[1, 1]),
    ('2026-12-01 10:40',            'Processing', ARRAY[1, 12],      ARRAY[1, 1]),
    ('2026-12-03 15:15',            'Paid',       ARRAY[20],         ARRAY[1]),
    ('2026-12-05 09:55',            'Paid',       ARRAY[2, 11, 14],  ARRAY[2, 1, 1]),
    ('2026-12-07 22:30',            'Pending',    ARRAY[18],         ARRAY[1])
  ) AS t(order_date, status, product_ids, quantities)
  LOOP
    i := i + 1;
    INSERT INTO "order" (customer_id, order_date, status, total, shipping_name, shipping_address, shipping_phone)
    VALUES (custs[1 + (i % array_length(custs, 1))], rec.order_date, rec.status, 0,
            'Sample Customer', 'Sample data for Lab 8', '+971500000000')
    RETURNING order_id INTO new_id;

    -- order_item.price = the product's current price at the time of the order
    INSERT INTO order_item (order_id, product_id, quantity, price)
    SELECT new_id, p.product_id, x.qty, p.price
    FROM unnest(rec.product_ids, rec.quantities) AS x(pid, qty)
    JOIN product p ON p.product_id = x.pid;

    UPDATE "order"
    SET total = (SELECT SUM(quantity * price) FROM order_item WHERE order_id = new_id)
    WHERE order_id = new_id;
  END LOOP;
END $$;
