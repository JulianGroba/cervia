-- ============================================================
-- CERVIA · esquema inicial para Supabase
-- Ejecutar una sola vez en el SQL Editor de un proyecto nuevo.
-- Región recomendada: UE (Frankfurt / Irlanda).
--
-- Incluye: perfiles, catálogo, stock por movimientos, grifos,
-- turnos, consumos, monedero, botellas compartidas, votaciones,
-- catas, cuotas, documentos y RLS.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- Perfiles y ajustes
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  numero text unique,
  nombre text not null,
  email text,
  telefono text,
  rol text not null default 'socio' check (rol in ('socio','barra','junta','admin')),
  alta date not null default current_date,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ajustes (
  id int primary key default 1 check (id = 1),
  recargo_invitado numeric(6,2) not null default 0.50 check (recargo_invitado >= 0),
  descuento_barra int not null default 50 check (descuento_barra between 0 and 100),
  permitir_saldo_negativo boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.ajustes (id) values (1) on conflict (id) do nothing;

-- ------------------------------------------------------------
-- Catálogo y stock
-- ------------------------------------------------------------
create table if not exists public.proveedores (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  contacto text,
  notas text,
  created_at timestamptz not null default now()
);

create table if not exists public.cervezas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo text not null default 'Otra',
  fabrica text not null default '',
  descripcion text not null default '',
  foto_path text,
  created_at timestamptz not null default now(),
  unique (nombre, fabrica)
);

create table if not exists public.existencias (
  id uuid primary key default gen_random_uuid(),
  cerveza_id uuid not null references public.cervezas(id) on delete cascade,
  formato text not null check (formato in ('Botella 33 cl','Lata 33 cl','Botella 75 cl','Barril 20 L','Barril 30 L')),
  minimo numeric(10,2) not null default 0 check (minimo >= 0),
  pvp numeric(8,2) not null default 0 check (pvp >= 0),
  coste numeric(8,2) not null default 0 check (coste >= 0),
  ubicacion text,
  created_at timestamptz not null default now(),
  unique (cerveza_id, formato)
);

-- Movimientos con cantidad firmada:
-- entrada = +, salida/merma = -, ajuste = + o -.
create table if not exists public.movimientos_stock (
  id uuid primary key default gen_random_uuid(),
  existencia_id uuid not null references public.existencias(id) on delete cascade,
  tipo text not null check (tipo in ('entrada','salida','ajuste','merma')),
  cantidad numeric(10,2) not null check (cantidad <> 0),
  motivo text not null default '',
  usuario_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create or replace view public.stock_existencias as
select e.id, e.cerveza_id, c.nombre, c.tipo, c.fabrica, c.descripcion, c.foto_path,
       e.formato, e.minimo, e.pvp, e.ubicacion,
       coalesce(sum(m.cantidad), 0)::numeric(10,2) as uds
from public.existencias e
join public.cervezas c on c.id = e.cerveza_id
left join public.movimientos_stock m on m.existencia_id = e.id
group by e.id, c.id;

-- Stock con coste: solo barra/junta. Un socio no puede llamarlo.
create or replace function public.stock_barra()
returns table (
  id uuid, cerveza_id uuid, nombre text, tipo text, fabrica text,
  formato text, minimo numeric, pvp numeric, coste numeric, ubicacion text, uds numeric
)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.es_barra() then raise exception 'Sin permiso'; end if;
  return query
    select s.id, s.cerveza_id, s.nombre, s.tipo, s.fabrica,
           s.formato, s.minimo, s.pvp, e.coste, s.ubicacion, s.uds
    from public.stock_existencias s
    join public.existencias e on e.id = s.id
    order by s.nombre, s.formato;
end $$;

-- ------------------------------------------------------------
-- Grifos
-- ------------------------------------------------------------
create table if not exists public.grifos (
  n int primary key check (n between 1 and 4),
  existencia_id uuid references public.existencias(id) on delete set null,
  restante_l numeric(6,2) not null default 0 check (restante_l >= 0),
  temperatura numeric(4,1),
  precio_cata numeric(6,2) not null default 0 check (precio_cata >= 0),
  precio_cana numeric(6,2) not null default 0 check (precio_cana >= 0),
  precio_pinta numeric(6,2) not null default 0 check (precio_pinta >= 0),
  updated_at timestamptz not null default now()
);

create or replace view public.grifos_publicos as
select g.n, c.nombre, c.tipo, c.fabrica, g.restante_l, g.temperatura,
       g.precio_cata, g.precio_cana, g.precio_pinta
from public.grifos g
left join public.existencias e on e.id = g.existencia_id
left join public.cervezas c on c.id = e.cerveza_id;

-- ------------------------------------------------------------
-- Turnos de barra
-- ------------------------------------------------------------
create table if not exists public.turnos (
  fecha date primary key,
  socio_id uuid references public.profiles(id) on delete set null,
  fijo boolean not null default false,
  abierto boolean not null default false,
  abierto_at timestamptz,
  cerrado_at timestamptz,
  nota text
);

-- ------------------------------------------------------------
-- Consumos y monedero
-- ------------------------------------------------------------
create table if not exists public.consumos (
  id uuid primary key default gen_random_uuid(),
  socio_id uuid references public.profiles(id) on delete set null,
  invitado boolean not null default false,
  grupo_id uuid,
  producto text not null,
  formato text not null,
  precio_base numeric(8,2) not null check (precio_base >= 0),
  descuento_pct int not null default 0 check (descuento_pct between 0 and 100),
  recargo numeric(8,2) not null default 0 check (recargo >= 0),
  importe numeric(8,2) not null check (importe >= 0),
  pago text not null check (pago in ('monedero','efectivo','invitacion')),
  grifo_n int references public.grifos(n) on delete set null,
  existencia_id uuid references public.existencias(id) on delete set null,
  turno_fecha date references public.turnos(fecha) on delete set null,
  creado_por uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (invitado or socio_id is not null)
);

create table if not exists public.monedero_movimientos (
  id uuid primary key default gen_random_uuid(),
  socio_id uuid not null references public.profiles(id) on delete cascade,
  tipo text not null check (tipo in ('recarga','consumo','ajuste','devolucion')),
  importe numeric(8,2) not null,
  motivo text not null default '',
  consumo_id uuid references public.consumos(id) on delete set null,
  creado_por uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Votaciones
-- ------------------------------------------------------------
create table if not exists public.votaciones (
  id uuid primary key default gen_random_uuid(),
  pregunta text not null,
  detalle text not null default '',
  cierra date not null,
  estado text not null default 'abierta' check (estado in ('abierta','cerrada')),
  publica boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.votacion_opciones (
  id uuid primary key default gen_random_uuid(),
  votacion_id uuid not null references public.votaciones(id) on delete cascade,
  texto text not null,
  orden int not null default 0,
  unique (votacion_id, texto)
);

create table if not exists public.votos (
  votacion_id uuid not null references public.votaciones(id) on delete cascade,
  socio_id uuid not null references public.profiles(id) on delete cascade,
  opcion_id uuid not null references public.votacion_opciones(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (votacion_id, socio_id)
);

-- ------------------------------------------------------------
-- Catas, documentos y cuotas
-- ------------------------------------------------------------
create table if not exists public.catas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text not null default '',
  fecha date not null,
  hora time,
  lugar text not null default 'Local CERVIA',
  plazas int not null default 20 check (plazas > 0),
  precio_socio numeric(8,2) not null default 0,
  precio_invitado numeric(8,2) not null default 0,
  estado text not null default 'abierta' check (estado in ('abierta','cerrada')),
  created_at timestamptz not null default now()
);

create table if not exists public.cata_inscripciones (
  id uuid primary key default gen_random_uuid(),
  cata_id uuid not null references public.catas(id) on delete cascade,
  socio_id uuid not null references public.profiles(id) on delete cascade,
  estado text not null default 'apuntado' check (estado in ('apuntado','lista_espera','cancelado')),
  created_at timestamptz not null default now(),
  unique (cata_id, socio_id)
);

create table if not exists public.documentos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  categoria text not null default 'General',
  storage_path text,
  visible_para text not null default 'socios' check (visible_para in ('socios','junta')),
  created_at timestamptz not null default now()
);

create table if not exists public.cuotas (
  id uuid primary key default gen_random_uuid(),
  socio_id uuid not null references public.profiles(id) on delete cascade,
  ejercicio int not null,
  importe numeric(8,2) not null default 40,
  estado text not null default 'pendiente' check (estado in ('pendiente','pagada','exenta')),
  fecha_pago date,
  metodo text,
  created_at timestamptz not null default now(),
  unique (socio_id, ejercicio)
);

create or replace view public.directorio as
select id, numero, nombre, rol, activo
from public.profiles
where activo;

-- ------------------------------------------------------------
-- Triggers
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists profiles_updated on public.profiles;
create trigger profiles_updated before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists ajustes_updated on public.ajustes;
create trigger ajustes_updated before update on public.ajustes
for each row execute function public.set_updated_at();

drop trigger if exists grifos_updated on public.grifos;
create trigger grifos_updated before update on public.grifos
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.profiles (id, nombre, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'nombre', ''), split_part(coalesce(new.email, 'socio'), '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- Roles y helpers
-- ------------------------------------------------------------
create or replace function public.es_junta()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and rol in ('junta','admin') and activo
  );
$$;

create or replace function public.es_barra()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and rol in ('barra','junta','admin') and activo
  );
$$;

create or replace function public.mi_saldo()
returns numeric language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(sum(importe), 0)::numeric(8,2)
  from public.monedero_movimientos
  where socio_id = auth.uid();
$$;

create or replace function public.saldo_socio(p_socio uuid)
returns numeric language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not (public.es_junta() or public.es_barra()) then
    raise exception 'Sin permiso';
  end if;
  return (
    select coalesce(sum(importe), 0)::numeric(8,2)
    from public.monedero_movimientos
    where socio_id = p_socio
  );
end $$;

create or replace function public.actualizar_mi_perfil(p_nombre text, p_telefono text default null)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'No autenticado'; end if;
  update public.profiles
     set nombre = coalesce(nullif(trim(p_nombre), ''), nombre),
         telefono = coalesce(p_telefono, telefono)
   where id = auth.uid();
end $$;

-- ------------------------------------------------------------
-- Stock: cargar, ajustar y crear cerveza
-- ------------------------------------------------------------
create or replace function public.cargar_stock(p_existencia uuid, p_cantidad numeric, p_precio numeric default null)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare v_formato text;
begin
  if not public.es_barra() then raise exception 'Sin permiso'; end if;
  if p_cantidad <= 0 then raise exception 'La cantidad debe ser mayor que 0'; end if;

  select formato into v_formato from public.existencias where id = p_existencia;
  if not found then raise exception 'Existencia no válida'; end if;

  if p_precio is not null and p_precio >= 0 then
    if v_formato like 'Barril%' then
      update public.existencias set coste = p_precio where id = p_existencia;
    else
      update public.existencias set pvp = p_precio where id = p_existencia;
    end if;
  end if;

  insert into public.movimientos_stock (existencia_id, tipo, cantidad, motivo, usuario_id)
  values (p_existencia, 'entrada', p_cantidad, 'Carga de stock', auth.uid());
end $$;

create or replace function public.ajustar_stock(p_existencia uuid, p_cantidad numeric, p_motivo text default '')
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.es_barra() then raise exception 'Sin permiso'; end if;
  if p_cantidad = 0 then raise exception 'Cantidad 0'; end if;
  if not exists (select 1 from public.existencias where id = p_existencia) then
    raise exception 'Existencia no válida';
  end if;
  insert into public.movimientos_stock (existencia_id, tipo, cantidad, motivo, usuario_id)
  values (p_existencia, 'ajuste', p_cantidad, coalesce(nullif(p_motivo,''), 'Ajuste de inventario'), auth.uid());
end $$;

create or replace function public.crear_existencia(
  p_nombre text,
  p_tipo text,
  p_fabrica text,
  p_formato text,
  p_uds numeric default 0,
  p_pvp numeric default 0,
  p_coste numeric default 0,
  p_descripcion text default '',
  p_foto_path text default null
) returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_cerveza uuid;
  v_ex uuid;
  v_barril boolean;
begin
  if not public.es_barra() then raise exception 'Sin permiso'; end if;
  if nullif(trim(p_nombre), '') is null then raise exception 'Falta el nombre'; end if;
  if p_formato not in ('Botella 33 cl','Lata 33 cl','Botella 75 cl','Barril 20 L','Barril 30 L') then
    raise exception 'Formato no válido';
  end if;

  v_barril := p_formato like 'Barril%';

  insert into public.cervezas (nombre, tipo, fabrica, descripcion, foto_path)
  values (trim(p_nombre), coalesce(nullif(trim(p_tipo),''),'Otra'), coalesce(trim(p_fabrica),''),
          coalesce(p_descripcion,''), p_foto_path)
  on conflict (nombre, fabrica) do update
    set tipo = excluded.tipo,
        descripcion = case when excluded.descripcion <> '' then excluded.descripcion else public.cervezas.descripcion end,
        foto_path = coalesce(excluded.foto_path, public.cervezas.foto_path)
  returning id into v_cerveza;

  insert into public.existencias (cerveza_id, formato, pvp, coste)
  values (v_cerveza, p_formato,
          case when v_barril then 0 else greatest(p_pvp, 0) end,
          greatest(p_coste, 0))
  on conflict (cerveza_id, formato) do update
    set pvp = case when not v_barril and p_pvp > 0 then p_pvp else public.existencias.pvp end,
        coste = case when p_coste > 0 then p_coste else public.existencias.coste end
  returning id into v_ex;

  if p_uds > 0 then
    insert into public.movimientos_stock (existencia_id, tipo, cantidad, motivo, usuario_id)
    values (v_ex, 'entrada', p_uds, 'Alta de cerveza', auth.uid());
  end if;

  return v_ex;
end $$;

-- ------------------------------------------------------------
-- Turnos
-- ------------------------------------------------------------
create or replace function public.apuntarse_turno(p_fecha date)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare v_socio uuid; v_fijo boolean;
begin
  if auth.uid() is null then raise exception 'No autenticado'; end if;
  if p_fecha < current_date then raise exception 'Fecha pasada'; end if;

  select socio_id, fijo into v_socio, v_fijo
  from public.turnos where fecha = p_fecha for update;
  if not found then raise exception 'Turno no disponible'; end if;
  if v_fijo then raise exception 'Este turno es fijo'; end if;
  if v_socio is not null and v_socio <> auth.uid() then raise exception 'Turno ocupado'; end if;

  update public.turnos set socio_id = auth.uid() where fecha = p_fecha;
end $$;

create or replace function public.liberar_turno(p_fecha date)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare v_socio uuid; v_fijo boolean;
begin
  if auth.uid() is null then raise exception 'No autenticado'; end if;
  select socio_id, fijo into v_socio, v_fijo
  from public.turnos where fecha = p_fecha for update;
  if not found then raise exception 'Turno no disponible'; end if;
  if v_fijo then raise exception 'Este turno es fijo'; end if;
  if v_socio <> auth.uid() then raise exception 'No es tu turno'; end if;
  update public.turnos set socio_id = null where fecha = p_fecha;
end $$;

create or replace function public.abrir_turno(p_fecha date default current_date)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare v_socio uuid;
begin
  if not public.es_barra() then raise exception 'Sin permiso'; end if;
  select socio_id into v_socio from public.turnos where fecha = p_fecha for update;
  if not found then raise exception 'Turno no disponible'; end if;
  if v_socio is null then raise exception 'No hay nadie apuntado'; end if;
  if v_socio <> auth.uid() and not public.es_junta() then raise exception 'No es tu turno'; end if;

  update public.turnos
     set abierto = true, abierto_at = now(), cerrado_at = null
   where fecha = p_fecha;

  update public.turnos
     set abierto = false, cerrado_at = now()
   where fecha <> p_fecha and abierto;
end $$;

create or replace function public.cerrar_turno(p_fecha date default current_date)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.es_barra() then raise exception 'Sin permiso'; end if;
  update public.turnos
     set abierto = false, cerrado_at = now()
   where fecha = p_fecha and abierto;
end $$;

-- ------------------------------------------------------------
-- Consumos: grifo y botella compartida
-- ------------------------------------------------------------
create or replace function public.registrar_consumo_grifo(
  p_socio uuid,
  p_grifo int,
  p_formato text,
  p_pago text default 'monedero',
  p_invitado boolean default false
) returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_id uuid := gen_random_uuid();
  v_ml int;
  v_litros numeric;
  v_base numeric;
  v_dto int := 0;
  v_recargo numeric := 0;
  v_importe numeric;
  v_pago text;
  v_turno uuid;
  v_producto text;
  v_restante numeric;
  v_saldo numeric;
  v_permite boolean;
begin
  if not public.es_barra() then raise exception 'Sin permiso de barra'; end if;
  if p_formato not in ('cata','cana','pinta') then raise exception 'Formato no válido'; end if;
  if p_invitado then p_socio := null; end if;

  if p_socio is not null then
    if not exists (select 1 from public.profiles where id = p_socio and activo) then
      raise exception 'Socio no válido';
    end if;
  elsif not p_invitado then
    raise exception 'Falta el socio o el invitado';
  end if;

  select g.restante_l,
         case p_formato when 'cata' then g.precio_cata when 'cana' then g.precio_cana else g.precio_pinta end,
         c.nombre
    into v_restante, v_base, v_producto
  from public.grifos g
  join public.existencias e on e.id = g.existencia_id
  join public.cervezas c on c.id = e.cerveza_id
  where g.n = p_grifo;

  if v_restante is null then raise exception 'Grifo sin barril'; end if;

  v_ml := case p_formato when 'cata' then 100 when 'cana' then 250 else 400 end;
  v_litros := v_ml / 1000.0;
  if v_restante < v_litros then raise exception 'No queda cerveza en el grifo'; end if;

  select socio_id into v_turno
  from public.turnos
  where fecha = current_date and abierto
  order by abierto_at desc nulls last
  limit 1;

  if p_socio is not null and v_turno = p_socio then
    select descuento_barra into v_dto from public.ajustes where id = 1;
  end if;
  if p_invitado then
    select recargo_invitado into v_recargo from public.ajustes where id = 1;
  end if;

  v_importe := round(v_base * (1 - v_dto / 100.0) + v_recargo, 2);
  v_pago := case when p_invitado then 'efectivo' else p_pago end;
  if v_pago not in ('monedero','efectivo','invitacion') then raise exception 'Pago no válido'; end if;

  if v_pago = 'monedero' then
    if p_socio is null then raise exception 'Un invitado no usa monedero'; end if;
    select coalesce(sum(importe), 0) into v_saldo
    from public.monedero_movimientos where socio_id = p_socio;
    select permitir_saldo_negativo into v_permite from public.ajustes where id = 1;
    if not v_permite and v_saldo < v_importe then raise exception 'Saldo insuficiente'; end if;
  end if;

  update public.grifos
     set restante_l = restante_l - v_litros, updated_at = now()
   where n = p_grifo;

  insert into public.consumos (
    id, socio_id, invitado, producto, formato, precio_base, descuento_pct,
    recargo, importe, pago, grifo_n, turno_fecha, creado_por
  ) values (
    v_id, p_socio, p_invitado, v_producto,
    case p_formato when 'cata' then 'Cata' when 'cana' then 'Caña' else 'Pinta' end,
    v_base, v_dto, v_recargo, v_importe, v_pago, p_grifo,
    case when v_turno is not null then current_date else null end, auth.uid()
  );

  if v_pago = 'monedero' then
    insert into public.monedero_movimientos (socio_id, tipo, importe, motivo, consumo_id, creado_por)
    values (p_socio, 'consumo', -v_importe, 'Consumo en barra', v_id, auth.uid());
  end if;

  return v_id;
end $$;

create or replace function public.registrar_botella(
  p_existencia uuid,
  p_participantes uuid[],
  p_pago text default 'monedero'
) returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_n int;
  v_precio numeric;
  v_producto text;
  v_stock numeric;
  v_per numeric;
  v_resto numeric;
  v_grupo uuid := gen_random_uuid();
  v_dto int;
  v_turno uuid;
  v_socio uuid;
  v_guest boolean;
  v_importe numeric;
  v_recargo numeric;
  v_pago text;
  v_saldo numeric;
  v_permite boolean;
  i int;
begin
  if not public.es_barra() then raise exception 'Sin permiso de barra'; end if;
  if p_pago not in ('monedero','efectivo','invitacion') then raise exception 'Pago no válido'; end if;

  v_n := coalesce(array_length(p_participantes, 1), 0);
  if v_n < 1 or v_n > 10 then raise exception 'Entre 1 y 10 participantes'; end if;

  select e.pvp, c.nombre, s.uds
    into v_precio, v_producto, v_stock
  from public.existencias e
  join public.cervezas c on c.id = e.cerveza_id
  join public.stock_existencias s on s.id = e.id
  where e.id = p_existencia and e.formato not like 'Barril%';

  if v_precio is null then raise exception 'Botella no válida'; end if;
  if v_stock < 1 then raise exception 'Sin stock'; end if;

  v_per := round(v_precio / v_n, 2);
  v_resto := round(v_precio - v_per * v_n, 2);

  select socio_id into v_turno
  from public.turnos
  where fecha = current_date and abierto
  order by abierto_at desc nulls last
  limit 1;

  for i in 1..v_n loop
    v_socio := p_participantes[i];
    v_guest := v_socio is null;

    if not v_guest and not exists (select 1 from public.profiles where id = v_socio and activo) then
      raise exception 'Socio no válido';
    end if;

    v_dto := case
      when not v_guest and v_socio = v_turno
        then (select descuento_barra from public.ajustes where id = 1)
      else 0
    end;
    v_recargo := case
      when v_guest then (select recargo_invitado from public.ajustes where id = 1)
      else 0
    end;
    v_importe := round((v_per + case when i = 1 then v_resto else 0 end) * (1 - v_dto / 100.0) + v_recargo, 2);
    v_pago := case when v_guest then 'efectivo' else p_pago end;

    if v_pago = 'monedero' then
      select coalesce(sum(importe), 0) into v_saldo
      from public.monedero_movimientos where socio_id = v_socio;
      select permitir_saldo_negativo into v_permite from public.ajustes where id = 1;
      if not v_permite and v_saldo < v_importe then raise exception 'Saldo insuficiente'; end if;
    end if;

    insert into public.consumos (
      socio_id, invitado, grupo_id, producto, formato, precio_base,
      descuento_pct, recargo, importe, pago, existencia_id, turno_fecha, creado_por
    ) values (
      v_socio, v_guest, v_grupo, v_producto,
      case when v_n > 1 then 'Botella ÷ ' || v_n else 'Botella' end,
      v_per + case when i = 1 then v_resto else 0 end,
      v_dto, v_recargo, v_importe, v_pago, p_existencia,
      case when v_turno is not null then current_date else null end, auth.uid()
    );

    if v_pago = 'monedero' then
      insert into public.monedero_movimientos (socio_id, tipo, importe, motivo, creado_por)
      values (v_socio, 'consumo', -v_importe, 'Botella compartida', auth.uid());
    end if;
  end loop;

  insert into public.movimientos_stock (existencia_id, tipo, cantidad, motivo, usuario_id)
  values (p_existencia, 'salida', -1, 'Venta de botella', auth.uid());

  return v_grupo;
end $$;

-- ------------------------------------------------------------
-- Votaciones
-- ------------------------------------------------------------
create or replace function public.votar(p_votacion uuid, p_opcion uuid)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare v_estado text; v_ok boolean;
begin
  if auth.uid() is null then raise exception 'No autenticado'; end if;
  select estado into v_estado from public.votaciones where id = p_votacion;
  if v_estado is distinct from 'abierta' then raise exception 'Votación cerrada'; end if;
  select exists (
    select 1 from public.votacion_opciones
    where id = p_opcion and votacion_id = p_votacion
  ) into v_ok;
  if not v_ok then raise exception 'Opción no válida'; end if;

  insert into public.votos (votacion_id, socio_id, opcion_id)
  values (p_votacion, auth.uid(), p_opcion)
  on conflict (votacion_id, socio_id)
  do update set opcion_id = excluded.opcion_id, created_at = now();
end $$;

create or replace function public.resultados_votacion(p_votacion uuid)
returns table (opcion_id uuid, texto text, votos bigint, pct numeric)
language sql stable security definer set search_path = public, pg_temp as $$
  with conteo as (
    select o.id, o.texto, o.orden, count(v.socio_id)::bigint as n
    from public.votacion_opciones o
    left join public.votos v on v.opcion_id = o.id and v.votacion_id = o.votacion_id
    where o.votacion_id = p_votacion
    group by o.id, o.texto, o.orden
  ), total as (
    select coalesce(sum(n), 0)::numeric as t from conteo
  )
  select c.id, c.texto, c.n,
         case when t = 0 then 0 else round(100.0 * c.n / t, 0) end
  from conteo c cross join total
  order by c.orden, c.texto;
$$;

-- ------------------------------------------------------------
-- Catas
-- ------------------------------------------------------------
create or replace function public.inscribirse_cata(p_cata uuid)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare v_estado text; v_plazas int; v_apuntados int;
begin
  if auth.uid() is null then raise exception 'No autenticado'; end if;
  select estado, plazas into v_estado, v_plazas from public.catas where id = p_cata;
  if not found then raise exception 'Cata no válida'; end if;
  if v_estado <> 'abierta' then raise exception 'Cata cerrada'; end if;

  select count(*) into v_apuntados
  from public.cata_inscripciones
  where cata_id = p_cata and estado = 'apuntado';

  if v_apuntados >= v_plazas and not exists (
    select 1 from public.cata_inscripciones
    where cata_id = p_cata and socio_id = auth.uid() and estado = 'apuntado'
  ) then
    raise exception 'Cata completa';
  end if;

  insert into public.cata_inscripciones (cata_id, socio_id, estado)
  values (p_cata, auth.uid(), 'apuntado')
  on conflict (cata_id, socio_id) do update set estado = 'apuntado', created_at = now();
end $$;

create or replace function public.cancelar_cata(p_cata uuid)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'No autenticado'; end if;
  update public.cata_inscripciones
     set estado = 'cancelado'
   where cata_id = p_cata and socio_id = auth.uid();
end $$;

-- ------------------------------------------------------------
-- RLS
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.ajustes enable row level security;
alter table public.proveedores enable row level security;
alter table public.cervezas enable row level security;
alter table public.existencias enable row level security;
alter table public.movimientos_stock enable row level security;
alter table public.grifos enable row level security;
alter table public.turnos enable row level security;
alter table public.consumos enable row level security;
alter table public.monedero_movimientos enable row level security;
alter table public.votaciones enable row level security;
alter table public.votacion_opciones enable row level security;
alter table public.votos enable row level security;
alter table public.catas enable row level security;
alter table public.cata_inscripciones enable row level security;
alter table public.documentos enable row level security;
alter table public.cuotas enable row level security;

-- Perfiles: cada uno ve el suyo; la junta ve todos.
create policy "perfiles_lectura" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.es_junta());

create policy "perfiles_junta_update" on public.profiles
  for update to authenticated
  using (public.es_junta())
  with check (public.es_junta());

-- Ajustes
create policy "ajustes_lectura" on public.ajustes
  for select to authenticated using (true);

create policy "ajustes_junta" on public.ajustes
  for update to authenticated
  using (public.es_junta())
  with check (public.es_junta());

-- Proveedores
create policy "proveedores_barra" on public.proveedores
  for select to authenticated using (public.es_barra());

create policy "proveedores_junta" on public.proveedores
  for all to authenticated
  using (public.es_junta())
  with check (public.es_junta());

-- Catálogo
create policy "cervezas_lectura" on public.cervezas
  for select to anon, authenticated using (true);

create policy "cervezas_barra" on public.cervezas
  for all to authenticated
  using (public.es_barra())
  with check (public.es_barra());

create policy "existencias_lectura" on public.existencias
  for select to authenticated using (true);

create policy "existencias_barra" on public.existencias
  for all to authenticated
  using (public.es_barra())
  with check (public.es_barra());

create policy "movimientos_lectura" on public.movimientos_stock
  for select to authenticated using (public.es_barra());

create policy "grifos_lectura" on public.grifos
  for select to anon, authenticated using (true);

create policy "grifos_barra" on public.grifos
  for all to authenticated
  using (public.es_barra())
  with check (public.es_barra());

-- Turnos
create policy "turnos_lectura" on public.turnos
  for select to authenticated using (true);

create policy "turnos_junta" on public.turnos
  for all to authenticated
  using (public.es_junta())
  with check (public.es_junta());

-- Consumos y monedero
create policy "consumos_propios" on public.consumos
  for select to authenticated
  using (socio_id = auth.uid() or public.es_barra());

create policy "monedero_propio" on public.monedero_movimientos
  for select to authenticated
  using (socio_id = auth.uid() or public.es_junta());

-- Votaciones
create policy "votaciones_lectura" on public.votaciones
  for select to anon, authenticated using (true);

create policy "votaciones_junta" on public.votaciones
  for all to authenticated
  using (public.es_junta())
  with check (public.es_junta());

create policy "opciones_lectura" on public.votacion_opciones
  for select to anon, authenticated using (true);

create policy "opciones_junta" on public.votacion_opciones
  for all to authenticated
  using (public.es_junta())
  with check (public.es_junta());

create policy "votos_propios" on public.votos
  for select to authenticated
  using (socio_id = auth.uid() or public.es_junta());

-- Catas
create policy "catas_lectura" on public.catas
  for select to anon, authenticated using (true);

create policy "catas_junta" on public.catas
  for all to authenticated
  using (public.es_junta())
  with check (public.es_junta());

create policy "inscripciones_propias" on public.cata_inscripciones
  for select to authenticated
  using (socio_id = auth.uid() or public.es_junta());

-- Documentos y cuotas
create policy "documentos_socios" on public.documentos
  for select to authenticated
  using (visible_para = 'socios' or public.es_junta());

create policy "documentos_junta" on public.documentos
  for all to authenticated
  using (public.es_junta())
  with check (public.es_junta());

create policy "cuotas_propias" on public.cuotas
  for select to authenticated
  using (socio_id = auth.uid() or public.es_junta());

create policy "cuotas_junta" on public.cuotas
  for all to authenticated
  using (public.es_junta())
  with check (public.es_junta());

-- ------------------------------------------------------------
-- Permisos
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.cervezas, public.grifos, public.votaciones,
  public.votacion_opciones, public.catas to anon, authenticated;

grant select on public.profiles, public.movimientos_stock,
  public.turnos, public.consumos, public.monedero_movimientos, public.votos,
  public.cata_inscripciones, public.ajustes, public.proveedores,
  public.documentos, public.cuotas to authenticated;

grant select on public.stock_existencias, public.directorio,
  public.grifos_publicos to authenticated;
grant select on public.grifos_publicos to anon;

grant insert, update, delete on public.cervezas, public.existencias,
  public.grifos, public.votaciones, public.votacion_opciones,
  public.catas, public.documentos, public.cuotas, public.proveedores,
  public.turnos to authenticated;

grant update on public.profiles, public.ajustes to authenticated;

revoke all on function public.handle_new_user() from public;
revoke all on function public.set_updated_at() from public;

revoke all on function public.es_junta() from public;
revoke all on function public.es_barra() from public;
revoke all on function public.stock_barra() from public;
revoke all on function public.mi_saldo() from public;
revoke all on function public.saldo_socio(uuid) from public;
revoke all on function public.actualizar_mi_perfil(text, text) from public;
revoke all on function public.cargar_stock(uuid, numeric, numeric) from public;
revoke all on function public.ajustar_stock(uuid, numeric, text) from public;
revoke all on function public.crear_existencia(text, text, text, text, numeric, numeric, numeric, text, text) from public;
revoke all on function public.apuntarse_turno(date) from public;
revoke all on function public.liberar_turno(date) from public;
revoke all on function public.abrir_turno(date) from public;
revoke all on function public.cerrar_turno(date) from public;
revoke all on function public.registrar_consumo_grifo(uuid, int, text, text, boolean) from public;
revoke all on function public.registrar_botella(uuid, uuid[], text) from public;
revoke all on function public.votar(uuid, uuid) from public;
revoke all on function public.resultados_votacion(uuid) from public;
revoke all on function public.inscribirse_cata(uuid) from public;
revoke all on function public.cancelar_cata(uuid) from public;

grant execute on function public.es_junta() to authenticated;
grant execute on function public.es_barra() to authenticated;
grant execute on function public.stock_barra() to authenticated;
grant execute on function public.mi_saldo() to authenticated;
grant execute on function public.saldo_socio(uuid) to authenticated;
grant execute on function public.actualizar_mi_perfil(text, text) to authenticated;
grant execute on function public.cargar_stock(uuid, numeric, numeric) to authenticated;
grant execute on function public.ajustar_stock(uuid, numeric, text) to authenticated;
grant execute on function public.crear_existencia(text, text, text, text, numeric, numeric, numeric, text, text) to authenticated;
grant execute on function public.apuntarse_turno(date) to authenticated;
grant execute on function public.liberar_turno(date) to authenticated;
grant execute on function public.abrir_turno(date) to authenticated;
grant execute on function public.cerrar_turno(date) to authenticated;
grant execute on function public.registrar_consumo_grifo(uuid, int, text, text, boolean) to authenticated;
grant execute on function public.registrar_botella(uuid, uuid[], text) to authenticated;
grant execute on function public.votar(uuid, uuid) to authenticated;
grant execute on function public.inscribirse_cata(uuid) to authenticated;
grant execute on function public.cancelar_cata(uuid) to authenticated;
grant execute on function public.resultados_votacion(uuid) to anon, authenticated;

-- ------------------------------------------------------------
-- Storage: fotos de cerveza (bucket público)
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('cervezas', 'cervezas', true)
on conflict (id) do nothing;

create policy "cervezas_fotos_lectura" on storage.objects
  for select using (bucket_id = 'cervezas');

create policy "cervezas_fotos_alta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'cervezas' and public.es_barra());

create policy "cervezas_fotos_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'cervezas' and public.es_barra());
