-- Approved progressive quantity tariff; existing orders and stock are unchanged.
ALTER TABLE public.bouquet_price_rules ADD COLUMN quantity_prices numeric[] NOT NULL DEFAULT ARRAY[50,75,100,125,150,165,180,195,205,220,240,255,270,285,300,315,330,350,365,380,400,420,440,460,480,500,520,540,560,580,590,600,615,625,635,645,655,670,680,690,700,710,725,735,745,755,765,780,790,800]::numeric[];
ALTER TABLE public.bouquet_price_rules ADD CONSTRAINT bouquet_quantity_prices_valid CHECK (array_ndims(quantity_prices)=1 AND array_lower(quantity_prices,1)=1 AND cardinality(quantity_prices)=50 AND array_position(quantity_prices,NULL) IS NULL AND 0 < ALL(quantity_prices));
CREATE OR REPLACE FUNCTION private.validate_order_pricing()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 IF flower_count>50 THEN RAISE EXCEPTION 'Acima de 50 flores, solicite orçamento personalizado.'; END IF;
 IF flower_count>0 THEN subtotal:=subtotal+rules.quantity_prices[flower_count]+special_count*rules.special_surcharge; END IF;
 subtotal:=round(subtotal,2);
 IF new.partial_total IS DISTINCT FROM subtotal THEN RAISE EXCEPTION 'Os preços foram atualizados. Recarregue o catálogo e revise seu carrinho.'; END IF;
 new.partial_total:=subtotal; new.items:=normalized;
 RETURN new;
END; $function$
;
