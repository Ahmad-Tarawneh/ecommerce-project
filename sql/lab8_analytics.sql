-- Lab 8: E-Commerce Data Analytics — KPI queries (run in Supabase → SQL Editor)
-- Note: our orders table is called "order" (quoted because ORDER is a reserved word).

/* 1. KPI — total revenue, number of orders, average order value */
SELECT
    SUM(total)            AS total_revenue,
    COUNT(*)              AS number_of_orders,
    ROUND(AVG(total), 2)  AS avg_order_value
FROM "order"
WHERE status != 'Cancelled';

/* 2. KPI — number of customers */
SELECT COUNT(DISTINCT customer_id) AS number_of_customers
FROM "order"
WHERE status != 'Cancelled';

/* 3. KPI — top-selling products */
SELECT p.name, SUM(oi.quantity) AS units_sold
FROM order_item oi
JOIN product p ON oi.product_id = p.product_id
GROUP BY p.name
ORDER BY units_sold DESC
LIMIT 10;

/* 4. KPI — revenue by category */
SELECT c.category_name, SUM(oi.quantity * oi.price) AS category_revenue
FROM order_item oi
JOIN product p  ON oi.product_id = p.product_id
JOIN category c ON p.category_id = c.category_id
GROUP BY c.category_name
ORDER BY category_revenue DESC;

/* 5. KPI — monthly sales trend */
SELECT DATE_TRUNC('month', order_date) AS month, SUM(total) AS monthly_revenue
FROM "order"
WHERE status != 'Cancelled'
GROUP BY month
ORDER BY month;

/* 6. KPI — order-status distribution */
SELECT status, COUNT(*) AS orders
FROM "order"
GROUP BY status;

/* Extra (interpretation question) — units sold vs current stock per product */
SELECT p.name, c.category_name, p.stock, COALESCE(SUM(oi.quantity), 0) AS units_sold
FROM product p
JOIN category c ON c.category_id = p.category_id
LEFT JOIN order_item oi ON oi.product_id = p.product_id
GROUP BY p.name, c.category_name, p.stock
ORDER BY units_sold DESC;
