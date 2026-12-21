-- Executes ONLY in the disposable PostgreSQL CI database.
\set ON_ERROR_STOP on
BEGIN;
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN;
CREATE SCHEMA private;
CREATE TABLE public.products (
 id integer PRIMARY KEY, name text NOT NULL, category text NOT NULL,
 price numeric(10,2), active boolean NOT NULL DEFAULT true,
 available boolean NOT NULL DEFAULT true, stock_quantity integer,
 promo_active boolean NOT NULL DEFAULT false, promo_price numeric(10,2),
 updated_at timestamptz DEFAULT now()
);
CREATE TABLE public.orders (
 id uuid PRIMARY KEY, status text NOT NULL DEFAULT 'recebido',
 items jsonb NOT NULL, partial_total numeric(10,2) NOT NULL
);
CREATE TABLE public.coupons (
 id integer PRIMARY KEY, code text NOT NULL, discount_type text NOT NULL,
 discount_value numeric NOT NULL, minimum_order_amount numeric NOT NULL DEFAULT 0,
 starts_at date NOT NULL, ends_at date NOT NULL, usage_limit integer,
 usage_count integer NOT NULL DEFAULT 0, active boolean NOT NULL DEFAULT true,
 customer_phone text, created_at timestamptz DEFAULT now()
);
CREATE FUNCTION private.old_stock_trigger() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RETURN NEW; END;$$;
CREATE TRIGGER trg_decrement_product_stock_on_order AFTER INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION private.old_stock_trigger();
GRANT SELECT ON public.coupons TO anon;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view active coupons" ON public.coupons FOR SELECT TO anon USING (active);

-- Apply the actual checked-in production migrations, not a rewritten trigger.
\ir ../supabase/migrations/20261220134957_canonical_bouquet_pricing_confirmed_stock_and_coupon_validation.sql
\ir ../supabase/migrations/20261220135321_remove_public_coupon_table_access.sql
\ir ../supabase/pricing-progressive.sql

CREATE FUNCTION pg_temp.check_case(ok boolean, description text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %',description; END IF; RAISE NOTICE 'PASS: %',description; END;
$$;
INSERT INTO public.products(id,name,category,price,stock_quantity,promo_active,promo_price) VALUES
 (1,'Common fixture','Flores',NULL,5,false,NULL),
 (2,'Special fixture','Flores especiais',NULL,3,false,NULL),
 (3,'Extra fixture','Adicionais',20,4,true,15),
 (4,'Unlimited fixture','Flores',NULL,NULL,false,NULL),
 (5,'No price fixture','Adicionais',NULL,3,false,NULL);
INSERT INTO public.coupons(id,code,discount_type,discount_value,starts_at,ends_at,customer_phone) VALUES
 (1,'QA','fixed',5,current_date-1,current_date+1,NULL),
 (2,'PRIVATEQA','fixed',10,current_date-1,current_date+1,'00000000000');

-- Mixed basket: 2 flowers (50 + 25 + 10) and 1 promoted extra (15) = 100.
INSERT INTO public.orders VALUES('00000000-0000-4000-8000-000000000001','recebido',
 '[{"product_id":1,"quantity":1,"name":"forged"},{"product_id":2,"quantity":1},{"product_id":3,"quantity":1}]',100);
SELECT pg_temp.check_case((SELECT stock_quantity=5 FROM public.products WHERE id=1) AND
 (SELECT stock_quantity=3 FROM public.products WHERE id=2) AND
 (SELECT stock_quantity=4 FROM public.products WHERE id=3),'received order does not reduce stock');
SELECT pg_temp.check_case((SELECT items->0->>'name'='Common fixture' AND (items->2->>'unit_price')::numeric=15 FROM public.orders WHERE id='00000000-0000-4000-8000-000000000001'),'server normalizes product metadata and promotion');
UPDATE public.orders SET status='em_producao' WHERE id='00000000-0000-4000-8000-000000000001';
SELECT pg_temp.check_case((SELECT stock_quantity=4 FROM public.products WHERE id=1) AND
 (SELECT stock_quantity=2 FROM public.products WHERE id=2) AND
 (SELECT stock_quantity=3 FROM public.products WHERE id=3),'confirmation reduces stock once');
UPDATE public.orders SET status='pronto' WHERE id='00000000-0000-4000-8000-000000000001';
UPDATE public.orders SET status='entregue' WHERE id='00000000-0000-4000-8000-000000000001';
SELECT pg_temp.check_case((SELECT stock_quantity=4 FROM public.products WHERE id=1),'later status changes do not double-decrement');
UPDATE public.orders SET status='cancelado' WHERE id='00000000-0000-4000-8000-000000000001';
SELECT pg_temp.check_case((SELECT stock_quantity=5 FROM public.products WHERE id=1) AND
 (SELECT stock_quantity=3 FROM public.products WHERE id=2) AND
 (SELECT stock_quantity=4 FROM public.products WHERE id=3),'cancellation returns exactly reserved stock');
UPDATE public.orders SET status='cancelado' WHERE id='00000000-0000-4000-8000-000000000001';
SELECT pg_temp.check_case((SELECT stock_quantity=5 FROM public.products WHERE id=1),'repeated cancellation does not over-credit');
UPDATE public.orders SET status='em_producao' WHERE id='00000000-0000-4000-8000-000000000001';
UPDATE public.orders SET status='recebido' WHERE id='00000000-0000-4000-8000-000000000001';
SELECT pg_temp.check_case((SELECT stock_quantity=5 FROM public.products WHERE id=1) AND NOT EXISTS(SELECT 1 FROM private.confirmed_stock_reservations),'reopen and return to received releases reservation');
INSERT INTO public.orders VALUES('00000000-0000-4000-8000-000000000002','recebido','[{"product_id":4,"quantity":2}]',75);
UPDATE public.orders SET status='em_producao' WHERE id='00000000-0000-4000-8000-000000000002';
SELECT pg_temp.check_case((SELECT stock_quantity IS NULL FROM public.products WHERE id=4),'unlimited made-to-order stock remains NULL');
INSERT INTO public.orders VALUES('00000000-0000-4000-8000-000000000003','recebido','[{"product_id":1,"quantity":1},{"product_id":2,"quantity":3}]',155);
INSERT INTO public.orders VALUES('00000000-0000-4000-8000-000000000004','recebido','[{"product_id":2,"quantity":2}]',95);
UPDATE public.orders SET status='em_producao' WHERE id='00000000-0000-4000-8000-000000000004';
DO $$BEGIN
 BEGIN
 UPDATE public.orders SET status='em_producao' WHERE id='00000000-0000-4000-8000-000000000003';
 RAISE EXCEPTION 'FAIL: confirmation with insufficient stock accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Estoque insuficiente%' THEN RAISE; END IF; END;
END$$;
SELECT pg_temp.check_case((SELECT status='recebido' FROM public.orders WHERE id='00000000-0000-4000-8000-000000000003') AND
 (SELECT stock_quantity=5 FROM public.products WHERE id=1) AND
 (SELECT stock_quantity=1 FROM public.products WHERE id=2),'failed confirmation is atomic; no partial decrement');
DO $$BEGIN
 BEGIN INSERT INTO public.orders VALUES(gen_random_uuid(),'recebido','[{"product_id":1,"quantity":1}]',1);
 RAISE EXCEPTION 'FAIL: forged price accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Os preços foram atualizados%' THEN RAISE; END IF; END;
 BEGIN INSERT INTO public.orders VALUES(gen_random_uuid(),'recebido','[{"product_id":1,"quantity":0}]',0);
 RAISE EXCEPTION 'FAIL: zero quantity accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Quantidade inválida%' THEN RAISE; END IF; END;
 BEGIN INSERT INTO public.orders VALUES(gen_random_uuid(),'recebido','[{"product_id":5,"quantity":1}]',0);
 RAISE EXCEPTION 'FAIL: unpriced product accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Produto sem preço válido%' THEN RAISE; END IF; END;
END$$;
SELECT pg_temp.check_case(NOT has_table_privilege('anon','public.coupons','SELECT') AND NOT has_column_privilege('anon','public.coupons','customer_phone','SELECT'),'anonymous cannot read coupon table or customer phone');
SELECT pg_temp.check_case(NOT has_function_privilege('anon','private.sync_confirmed_stock()','EXECUTE'),'stock function is not public RPC');
SET LOCAL ROLE anon;
DO $$BEGIN
 IF public.validate_store_coupon('QA','',100)->>'discount_value' IS DISTINCT FROM '5' THEN RAISE EXCEPTION 'FAIL: public coupon RPC'; END IF;
 IF public.validate_store_coupon('PRIVATEQA','wrong',100) IS NOT NULL THEN RAISE EXCEPTION 'FAIL: private coupon accepted for wrong phone'; END IF;
 IF public.validate_store_coupon('PRIVATEQA','00000000000',100) IS NULL OR public.validate_store_coupon('PRIVATEQA','00000000000',100) ? 'customer_phone' THEN RAISE EXCEPTION 'FAIL: private coupon privacy'; END IF;
 RAISE NOTICE 'PASS: coupon RPC, phone matching and privacy as anon';
END$$;
RESET ROLE;
-- Test all quantities against the independently approved tariff, without production data.
DO $qa$DECLARE n int; expected numeric[]:=ARRAY[50,75,100,125,150,165,180,195,205,220,240,255,270,285,300,315,330,350,365,380,400,420,440,460,480,500,520,540,560,580,590,600,615,625,635,645,655,670,680,690,700,710,725,735,745,755,765,780,790,800]; BEGIN
 FOR n IN 1..50 LOOP
 INSERT INTO public.orders VALUES(gen_random_uuid(),'recebido',jsonb_build_array(jsonb_build_object('product_id',4,'quantity',n)),expected[n]);
 END LOOP;
 BEGIN INSERT INTO public.orders VALUES(gen_random_uuid(),'recebido','[{"product_id":4,"quantity":51}]',820);
 RAISE EXCEPTION 'FAIL: oversized order accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Acima de 50 flores%' THEN RAISE; END IF; END;
 BEGIN INSERT INTO public.orders VALUES(gen_random_uuid(),'recebido','[{"product_id":4,"quantity":10}]',275);
 RAISE EXCEPTION 'FAIL: old price accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Os preços foram atualizados%' THEN RAISE; END IF; END;
 RAISE NOTICE 'PASS: 50 approved prices and quote boundary'; END $qa$;
ROLLBACK;
\echo ALL DATABASE REGRESSION CHECKS PASSED
