-- Smoke test local (solo Docker/Postgres normal; no Supabase).
-- Requiere stub-local.sql + migración + seed.
-- Simula roles con SET request.jwt.claim.sub y SET ROLE.

\set ON_ERROR_STOP on

-- ------------------------------------------------------------
-- Setup
-- ------------------------------------------------------------
reset role;
set request.jwt.claim.sub = '';

insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'junta@test.gal', '{"nombre":"Junta Test"}'::jsonb),
  ('22222222-2222-2222-2222-222222222222', 'barra@test.gal', '{"nombre":"Barra Test"}'::jsonb),
  ('33333333-3333-3333-3333-333333333333', 'socio-a@test.gal', '{"nombre":"Socio A"}'::jsonb),
  ('44444444-4444-4444-4444-444444444444', 'socio-b@test.gal', '{"nombre":"Socio B"}'::jsonb)
on conflict (id) do nothing;

update public.profiles set rol = 'junta', numero = '001', activo = true, nombre = 'Junta Test'
 where id = '11111111-1111-1111-1111-111111111111';
update public.profiles set rol = 'barra', numero = '002', activo = true, nombre = 'Barra Test'
 where id = '22222222-2222-2222-2222-222222222222';
update public.profiles set rol = 'socio', numero = '003', activo = true, nombre = 'Socio A'
 where id = '33333333-3333-3333-3333-333333333333';
update public.profiles set rol = 'socio', numero = '004', activo = true, nombre = 'Socio B'
 where id = '44444444-4444-4444-4444-444444444444';

insert into public.monedero_movimientos (socio_id, tipo, importe, motivo)
select '22222222-2222-2222-2222-222222222222', 'recarga', 50, 'Test recarga'
where not exists (
  select 1 from public.monedero_movimientos
  where socio_id = '22222222-2222-2222-2222-222222222222' and motivo = 'Test recarga'
);

insert into public.turnos (fecha, socio_id, fijo, abierto, abierto_at)
values (current_date, '22222222-2222-2222-2222-222222222222', false, true, now())
on conflict (fecha) do update
  set socio_id = excluded.socio_id, fijo = false, abierto = true, abierto_at = now();

insert into public.turnos (fecha, socio_id, fijo)
values (current_date + 7, null, false)
on conflict (fecha) do update set socio_id = null, fijo = false;

-- Privilegios de tabla
do $$
begin
  assert not has_table_privilege('anon', 'public.profiles', 'SELECT'), 'anon no debe leer perfiles';
  assert not has_table_privilege('anon', 'public.consumos', 'SELECT'), 'anon no debe leer consumos';
  assert not has_table_privilege('anon', 'public.monedero_movimientos', 'SELECT'), 'anon no debe leer monedero';
  assert not has_table_privilege('anon', 'public.existencias', 'SELECT'), 'anon no debe leer existencias';
  assert has_table_privilege('anon', 'public.cervezas', 'SELECT'), 'anon debe leer cervezas';
  assert has_table_privilege('anon', 'public.grifos_publicos', 'SELECT'), 'anon debe leer grifos públicos';
  assert has_table_privilege('anon', 'public.catas', 'SELECT'), 'anon debe leer catas';
  assert not has_table_privilege('authenticated', 'public.existencias', 'SELECT'), 'coste no debe ser visible';
  assert not has_table_privilege('authenticated', 'public.consumos', 'INSERT'), 'consumos se escriben por RPC';
  assert not has_table_privilege('authenticated', 'public.monedero_movimientos', 'INSERT'), 'monedero se escribe por RPC';
  assert has_function_privilege('authenticated', 'public.stock_barra()', 'EXECUTE'), 'barra debe poder ejecutar stock_barra';
  raise notice 'privilegios OK';
end $$;

-- ------------------------------------------------------------
-- RLS como anon
-- ------------------------------------------------------------
reset role;
set request.jwt.claim.sub = '';
set role anon;
do $$
declare n bigint;
begin
  select count(*) into n from public.cervezas;
  assert n = 9, 'anon cervezas: ' || n;
  select count(*) into n from public.catas;
  assert n = 4, 'anon catas: ' || n;
  select count(*) into n from public.grifos_publicos;
  assert n = 4, 'anon grifos: ' || n;
  select count(*) into n from public.votaciones;
  assert n = 1, 'anon votaciones: ' || n;
  raise notice 'anon OK';
end $$;
reset role;

-- ------------------------------------------------------------
-- RLS como socio A
-- ------------------------------------------------------------
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
set role authenticated;
do $$
declare n bigint;
begin
  select count(*) into n from public.profiles;
  assert n = 1, 'socio A perfiles: ' || n;
  select count(*) into n from public.consumos;
  assert n = 0, 'socio A consumos: ' || n;
  select count(*) into n from public.monedero_movimientos;
  assert n = 0, 'socio A monedero: ' || n;
  select count(*) into n from public.stock_existencias;
  assert n = 14, 'socio A stock: ' || n;
  raise notice 'socio A RLS OK';
end $$;

do $$
declare n int;
begin
  update public.profiles set rol = 'junta' where id = '33333333-3333-3333-3333-333333333333';
  get diagnostics n = row_count;
  assert n = 0, 'socio A no debe poder cambiar su rol';
exception when insufficient_privilege then
  raise notice 'socio A sin privilegio de update (también válido)';
end $$;

do $$
begin
  perform public.stock_barra();
  raise exception 'stock_barra debió fallar para socio';
exception when others then
  if position('Sin permiso' in sqlerrm) = 0 then raise; end if;
  raise notice 'stock_barra protegido para socio';
end $$;
reset role;

-- ------------------------------------------------------------
-- RLS como barra
-- ------------------------------------------------------------
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
set role authenticated;
do $$
declare n bigint; v_saldo numeric;
begin
  select count(*) into n from public.profiles;
  assert n = 1, 'barra perfiles directos: ' || n;
  select count(*) into n from public.directorio;
  assert n = 4, 'barra directorio: ' || n;
  select count(*) into n from public.consumos;
  assert n >= 0, 'barra consumos';
  select count(*) into n from public.monedero_movimientos;
  assert n >= 1, 'barra monedero propio';
  v_saldo := public.saldo_socio('33333333-3333-3333-3333-333333333333');
  assert v_saldo = 0, 'saldo socio A: ' || v_saldo;
  select count(*) into n from public.stock_barra();
  assert n = 14, 'stock_barra filas: ' || n;
  raise notice 'barra RLS OK';
end $$;
reset role;

-- ------------------------------------------------------------
-- RPC como barra
-- ------------------------------------------------------------
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
set role authenticated;
do $$
declare
  v_consumo uuid;
  v_consumo2 uuid;
  v_grupo uuid;
  v_ex uuid;
  v_importe numeric;
  v_dto int;
  v_restante numeric;
  v_n int;
  v_suma numeric;
  v_stock numeric;
  v_uds numeric;
  v_saldo numeric;
  v_coste numeric;
begin
  -- consumo con descuento de turno
  v_consumo := public.registrar_consumo_grifo(
    '22222222-2222-2222-2222-222222222222', 1, 'cana', 'monedero', false
  );
  select importe, descuento_pct into v_importe, v_dto
  from public.consumos where id = v_consumo;
  assert v_importe = 0.80, 'consumo con descuento: ' || v_importe;
  assert v_dto = 50, 'descuento: ' || v_dto;

  select restante_l into v_restante from public.grifos where n = 1;
  assert v_restante = 21.15, 'litros grifo 1: ' || v_restante;

  -- invitado con recargo
  v_consumo2 := public.registrar_consumo_grifo(null, 2, 'pinta', 'efectivo', true);
  select importe into v_importe from public.consumos where id = v_consumo2;
  assert v_importe = 3.60, 'invitado: ' || v_importe;

  -- botella compartida
  select s.id into v_ex
  from public.stock_existencias s
  where s.nombre = 'Saison da ría' and s.formato = 'Botella 75 cl';

  select uds into v_stock from public.stock_existencias where id = v_ex;
  assert v_stock = 6, 'stock inicial saison: ' || v_stock;

  v_grupo := public.registrar_botella(
    v_ex,
    array['22222222-2222-2222-2222-222222222222'::uuid, null]::uuid[],
    'monedero'
  );

  select count(*), sum(importe) into v_n, v_suma
  from public.consumos where grupo_id = v_grupo;
  assert v_n = 2, 'filas botella: ' || v_n;
  assert v_suma = 12.50, 'suma botella: ' || v_suma;

  select uds into v_stock from public.stock_existencias where id = v_ex;
  assert v_stock = 5, 'stock saison tras botella: ' || v_stock;

  -- stock
  select id into v_ex from public.stock_existencias where formato = 'Lata 33 cl' order by id limit 1;
  select uds into v_uds from public.stock_existencias where id = v_ex;
  perform public.cargar_stock(v_ex, 5, 3.00);
  assert (select uds from public.stock_existencias where id = v_ex) = v_uds + 5, 'carga stock';
  perform public.ajustar_stock(v_ex, -2, 'Test');
  assert (select uds from public.stock_existencias where id = v_ex) = v_uds + 3, 'ajuste stock';

  -- alta de cerveza
  v_ex := public.crear_existencia('Test Beer', 'IPA', 'Test', 'Botella 33 cl', 3, 4.00, 2.00, '', '');
  assert (select uds from public.stock_existencias where id = v_ex) = 3, 'alta cerveza';

  -- saldo propio
  v_saldo := public.mi_saldo();
  assert v_saldo = 45.20, 'saldo barra: ' || v_saldo;

  -- coste visible solo para barra
  select coste into v_coste from public.stock_barra()
  where nombre = 'Saison da ría' and formato = 'Botella 75 cl';
  assert v_coste = 9, 'coste saison: ' || v_coste;

  -- barra ve los consumos del turno
  select count(*) into v_n from public.consumos;
  assert v_n = 4, 'barra consumos: ' || v_n;

  -- abrir/cerrar turno
  perform public.abrir_turno(current_date);
  assert (select abierto from public.turnos where fecha = current_date) = true, 'turno abierto';
  perform public.cerrar_turno(current_date);
  assert (select abierto from public.turnos where fecha = current_date) = false, 'turno cerrado';

  raise notice 'RPC barra OK';
end $$;
reset role;

-- ------------------------------------------------------------
-- Voto y turno como socio A
-- ------------------------------------------------------------
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
set role authenticated;
do $$
declare v_poll uuid; v_op uuid; n bigint; v_cata uuid;
begin
  select id into v_poll from public.votaciones limit 1;
  select id into v_op from public.votacion_opciones where votacion_id = v_poll order by orden limit 1;
  perform public.votar(v_poll, v_op);
  select count(*) into n from public.votos where votacion_id = v_poll;
  assert n = 1, 'votos propios: ' || n;

  perform public.apuntarse_turno(current_date + 7);
  assert (select socio_id from public.turnos where fecha = current_date + 7)
    = '33333333-3333-3333-3333-333333333333', 'turno no apuntado';

  select id into v_cata from public.catas order by fecha limit 1;
  perform public.inscribirse_cata(v_cata);
  assert (select count(*) from public.cata_inscripciones where cata_id = v_cata) = 1, 'cata no inscrita';

  raise notice 'socio A acciones OK';
end $$;
reset role;

-- Resultados como anon
set request.jwt.claim.sub = '';
set role anon;
do $$
declare n bigint;
begin
  select sum(votos) into n from public.resultados_votacion((select id from public.votaciones limit 1));
  assert n = 1, 'resultados anon: ' || n;
  raise notice 'resultados anon OK';
end $$;
reset role;

-- Socio B no ve el voto de A
set request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';
set role authenticated;
do $$
declare n bigint;
begin
  select count(*) into n from public.votos;
  assert n = 0, 'socio B no debe ver votos ajenos: ' || n;
  select count(*) into n from public.profiles;
  assert n = 1, 'socio B perfiles: ' || n;
  raise notice 'socio B RLS OK';
end $$;
reset role;

-- ------------------------------------------------------------
-- RLS como junta
-- ------------------------------------------------------------
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
set role authenticated;
do $$
declare n bigint; v_saldo numeric;
begin
  select count(*) into n from public.profiles;
  assert n = 4, 'junta perfiles: ' || n;
  select count(*) into n from public.monedero_movimientos;
  assert n >= 3, 'junta monedero: ' || n;
  v_saldo := public.saldo_socio('33333333-3333-3333-3333-333333333333');
  assert v_saldo = 0, 'junta saldo socio A: ' || v_saldo;

  update public.profiles set telefono = '600000001'
   where id = '44444444-4444-4444-4444-444444444444';
  get diagnostics n = row_count;
  assert n = 1, 'junta update perfil';

  update public.ajustes set recargo_invitado = 0.50 where id = 1;
  get diagnostics n = row_count;
  assert n = 1, 'junta update ajustes';

  insert into public.turnos (fecha, socio_id, fijo)
  values (current_date + 14, '11111111-1111-1111-1111-111111111111', false);
  get diagnostics n = row_count;
  assert n = 1, 'junta insert turno';
  delete from public.turnos where fecha = current_date + 14;

  raise notice 'junta RLS OK';
end $$;
reset role;

do $$ begin raise notice 'SMOKE TEST COMPLETO OK'; end $$;
