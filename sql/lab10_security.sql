-- Lab 10: security hardening found during the security review (run once in Supabase → SQL Editor)

-- Risk: "client-side trust". The browser sends price and total, so a logged-in customer
-- could call the REST API directly and create an order with total = 1 AED.
-- Fix: the database ignores the browser's numbers and works them out itself.

-- 1) order_item.price is always copied from the product table
CREATE OR REPLACE FUNCTION public.set_order_item_price() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  SELECT price INTO NEW.price FROM product WHERE product_id = NEW.product_id;
  IF NEW.price IS NULL THEN
    RAISE EXCEPTION 'Unknown product %', NEW.product_id;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_order_item_price ON order_item;
CREATE TRIGGER trg_order_item_price
  BEFORE INSERT ON order_item
  FOR EACH ROW EXECUTE FUNCTION public.set_order_item_price();

-- 2) order.total is recalculated from its items every time an item is added
CREATE OR REPLACE FUNCTION public.recalc_order_total() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE "order"
  SET total = (SELECT COALESCE(SUM(quantity * price), 0) FROM order_item WHERE order_id = NEW.order_id)
  WHERE order_id = NEW.order_id;
  RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS trg_order_total ON order_item;
CREATE TRIGGER trg_order_total
  AFTER INSERT ON order_item
  FOR EACH ROW EXECUTE FUNCTION public.recalc_order_total();

-- 3) Customers may only create orders as 'Pending' or 'Paid' — never 'Shipped' / 'Delivered'
DROP POLICY IF EXISTS "Customers can insert their own orders" ON "order";
CREATE POLICY "Customers can insert their own orders" ON "order"
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = customer_id AND status IN ('Pending', 'Paid'));
