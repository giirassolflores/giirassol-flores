CREATE TABLE public.bouquet_price_rules (
 id integer PRIMARY KEY CHECK (id=1),
 first_flower numeric(10,2) NOT NULL CHECK(first_flower>=0),
 extra_flower numeric(10,2) NOT NULL CHECK(extra_flower>=0),
 special_surcharge numeric(10,2) NOT NULL CHECK(special_surcharge>=0)
);
ALTER TABLE public.bouquet_price_rules ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.bouquet_price_rules FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.bouquet_price_rules TO anon,authenticated;
CREATE POLICY "Public reads bouquet pricing" ON public.bouquet_price_rules FOR SELECT TO anon,authenticated USING (id=1);
INSERT INTO public.bouquet_price_rules VALUES (1,50,25,10);
CREATE OR REPLACE FUNCTION private.validate_order_pricing()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE entry jsonb; p public.products%rowtype; rules public.bouquet_price_rules%rowtype;
 qty integer; pid integer; flower_count integer:=0; special_count integer:=0; subtotal numeric:=0; unit_price numeric; normalized jsonb:='[]'::jsonb; ids integer[]:='{}'; 
BEGIN
 IF jsonb_typeof(new.items) IS DISTINCT FROM 'array' OR jsonb_array_length(new.items) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'O carrinho precisa conter produtos válidos.'; END IF;
 SELECT * INTO STRICT rules FROM public.bouquet_price_rules WHERE id=1;
 FOR entry IN SELECT value FROM jsonb_array_elements(new.items) ORDER BY value->>'product_id' LOOP
  IF jsonb_typeof(entry) IS DISTINCT FROM 'object' OR coalesce(entry->>'product_id','') !~ '^[0-9]{1,10}$' OR coalesce(entry->>'quantity','') !~ '^[0-9]{1,4}$' THEN RAISE EXCEPTION 'Produto ou quantidade inválida.'; END IF;
  pid:=(entry->>'product_id')::integer; qty:=(entry->>'quantity')::integer;
  IF qty NOT BETWEEN 1 AND 1000 OR pid=ANY(ids) THEN RAISE EXCEPTION 'Quantidade inválida ou produto duplicado.'; END IF;
  ids:=array_append(ids,pid);
  SELECT * INTO p FROM public.products WHERE id=pid AND active AND available FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Produto indisponível. Atualize o catálogo.'; END IF;
  IF p.stock_quantity IS NOT NULL AND p.stock_quantity<qty THEN RAISE EXCEPTION 'Estoque insuficiente para %.',p.name; END IF;
  IF p.category IN ('Flores','Flores especiais') THEN
   flower_count:=flower_count+qty; IF p.category='Flores especiais' THEN special_count:=special_count+qty; END IF;
   unit_price:=NULL;
  ELSE
   unit_price:=CASE WHEN p.promo_active AND p.promo_price IS NOT NULL THEN p.promo_price ELSE p.price END;
   IF unit_price IS NULL OR unit_price<0 THEN RAISE EXCEPTION 'Produto sem preço válido: %.',p.name; END IF;
   subtotal:=subtotal+unit_price*qty;
  END IF;
  normalized:=normalized||jsonb_build_array(jsonb_build_object('product_id',p.id,'name',p.name,'category',p.category,'quantity',qty,'unit_price',unit_price));
 END LOOP;
 IF flower_count>0 THEN subtotal:=subtotal+rules.first_flower+(flower_count-1)*rules.extra_flower+special_count*rules.special_surcharge; END IF;
 subtotal:=round(subtotal,2);
 IF new.partial_total IS DISTINCT FROM subtotal THEN RAISE EXCEPTION 'Os preços foram atualizados. Recarregue o catálogo e revise seu carrinho.'; END IF;
 new.partial_total:=subtotal; new.items:=normalized;
 RETURN new;
END; $$;
REVOKE ALL ON FUNCTION private.validate_order_pricing() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER aaa_validate_order_pricing BEFORE INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION private.validate_order_pricing();
CREATE TABLE private.confirmed_stock_reservations (
 order_id uuid PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
 quantities jsonb NOT NULL DEFAULT '[]'::jsonb
);
ALTER TABLE private.confirmed_stock_reservations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.confirmed_stock_reservations FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION private.sync_confirmed_stock()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE entry record; stock integer; product_name text; reservation jsonb;
BEGIN
 IF new.status=old.status THEN RETURN new; END IF;
 IF new.status IN ('em_producao','pronto','entregue') AND old.status IN ('recebido','cancelado') THEN
  IF EXISTS(SELECT 1 FROM private.confirmed_stock_reservations WHERE order_id=new.id) THEN RETURN new; END IF;
  reservation:='[]'::jsonb;
  FOR entry IN SELECT (x->>'product_id')::integer AS pid,sum((x->>'quantity')::integer)::integer AS qty FROM jsonb_array_elements(new.items) x WHERE x->>'product_id' ~ '^[0-9]{1,10}$' AND x->>'quantity' ~ '^[0-9]{1,4}$' GROUP BY 1 ORDER BY 1 LOOP
   IF entry.qty<=0 THEN RAISE EXCEPTION 'Quantidade inválida.'; END IF;
   SELECT stock_quantity,name INTO stock,product_name FROM public.products WHERE id=entry.pid FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Um produto da encomenda não existe mais. Revise o pedido.'; END IF;
   IF stock IS NOT NULL THEN
    IF stock<entry.qty THEN RAISE EXCEPTION 'Estoque insuficiente para %. Disponível: %, solicitado: %.',product_name,stock,entry.qty; END IF;
    UPDATE public.products SET stock_quantity=stock-entry.qty,updated_at=now() WHERE id=entry.pid;
    reservation:=reservation||jsonb_build_array(jsonb_build_object('pid',entry.pid,'qty',entry.qty));
   END IF;
  END LOOP;
  INSERT INTO private.confirmed_stock_reservations(order_id,quantities) VALUES(new.id,reservation);
 ELSIF new.status IN ('recebido','cancelado') THEN
  SELECT quantities INTO reservation FROM private.confirmed_stock_reservations WHERE order_id=new.id;
  IF FOUND THEN
   FOR entry IN SELECT (x->>'pid')::integer pid,(x->>'qty')::integer qty FROM jsonb_array_elements(reservation)x ORDER BY 1 LOOP
    UPDATE public.products SET stock_quantity=stock_quantity+entry.qty,updated_at=now() WHERE id=entry.pid AND stock_quantity IS NOT NULL;
   END LOOP;
   DELETE FROM private.confirmed_stock_reservations WHERE order_id=new.id;
  END IF;
 END IF;
 RETURN new;
END; $$;
REVOKE ALL ON FUNCTION private.sync_confirmed_stock() FROM PUBLIC,anon,authenticated;
DROP TRIGGER trg_decrement_product_stock_on_order ON public.orders;
CREATE TRIGGER trg_sync_confirmed_stock AFTER UPDATE OF status ON public.orders FOR EACH ROW EXECUTE FUNCTION private.sync_confirmed_stock();
CREATE SCHEMA IF NOT EXISTS checkout_private;
REVOKE ALL ON SCHEMA checkout_private FROM PUBLIC;
GRANT USAGE ON SCHEMA checkout_private TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION checkout_private.validate_coupon(p_code text,p_phone text,p_subtotal numeric)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
 SELECT jsonb_build_object('code',c.code,'discount_type',c.discount_type,'discount_value',c.discount_value)
 FROM public.coupons c WHERE upper(c.code)=upper(btrim(p_code)) AND c.active AND current_date BETWEEN c.starts_at AND c.ends_at
 AND p_subtotal>=c.minimum_order_amount AND (c.usage_limit IS NULL OR c.usage_count<c.usage_limit)
 AND (c.customer_phone IS NULL OR regexp_replace(coalesce(p_phone,''),'[^0-9]','','g')=regexp_replace(c.customer_phone,'[^0-9]','','g')) LIMIT 1
$$;
REVOKE ALL ON FUNCTION checkout_private.validate_coupon(text,text,numeric) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION checkout_private.validate_coupon(text,text,numeric) TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.validate_store_coupon(p_code text,p_phone text,p_subtotal numeric)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO '' AS $$ SELECT checkout_private.validate_coupon(p_code,p_phone,p_subtotal) $$;
REVOKE ALL ON FUNCTION public.validate_store_coupon(text,text,numeric) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.validate_store_coupon(text,text,numeric) TO anon,authenticated,service_role;
