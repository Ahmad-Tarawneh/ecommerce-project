-- Lab 6: Checkout and Orders — run once in Supabase → SQL Editor

-- 1) Schema adjustment: Supabase Auth user ids are UUIDs, so customer_id must be UUID
--    and must reference auth.users instead of the old integer customer table.
ALTER TABLE "order" DROP CONSTRAINT IF EXISTS order_customer_id_fkey;
ALTER TABLE "order" ALTER COLUMN customer_id TYPE UUID USING customer_id::text::uuid;
ALTER TABLE "order" ADD CONSTRAINT order_customer_id_fkey
  FOREIGN KEY (customer_id) REFERENCES auth.users(id);

-- Keep the shipping details the checkout form collects
ALTER TABLE "order" ADD COLUMN IF NOT EXISTS shipping_name    TEXT;
ALTER TABLE "order" ADD COLUMN IF NOT EXISTS shipping_address TEXT;
ALTER TABLE "order" ADD COLUMN IF NOT EXISTS shipping_phone   TEXT;

-- Only allow the statuses used in the order lifecycle
ALTER TABLE "order" DROP CONSTRAINT IF EXISTS order_status_check;
ALTER TABLE "order" ADD CONSTRAINT order_status_check
  CHECK (status IN ('Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'));

-- 2) Row Level Security: customers can only create and view their OWN orders
ALTER TABLE "order" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Customers can insert their own orders" ON "order";
DROP POLICY IF EXISTS "Customers can view their own orders" ON "order";
CREATE POLICY "Customers can insert their own orders" ON "order"
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Customers can view their own orders" ON "order"
  FOR SELECT TO authenticated USING (auth.uid() = customer_id);

ALTER TABLE order_item ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Customers can insert their own order items" ON order_item;
DROP POLICY IF EXISTS "Customers can view their own order items" ON order_item;
CREATE POLICY "Customers can insert their own order items" ON order_item
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM "order" WHERE order_id = order_item.order_id AND customer_id = auth.uid())
  );
CREATE POLICY "Customers can view their own order items" ON order_item
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM "order" WHERE order_id = order_item.order_id AND customer_id = auth.uid())
  );

-- 3) Step 5 — simulate an admin moving an order through the lifecycle
--    Pending → Paid → Processing → Shipped → Delivered
-- UPDATE "order" SET status = 'Shipped' WHERE order_id = 1;
