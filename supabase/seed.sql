-- ============================================================
-- CERVIA · datos de ejemplo para Supabase
-- Ejecutar DESPUÉS de la migración inicial.
-- Es opcional: sirve para probar la app con catálogo, grifos,
-- catas y una votación. No crea usuarios.
-- ============================================================

do $$
declare
  r record;
  v_cerveza uuid;
  v_ex uuid;
  v_poll uuid;
begin
  for r in
    select *
    from jsonb_to_recordset($json$
    [
      {"nombre":"Ría Pale Ale","tipo":"Pale ale","fabrica":"Cervexa da Ría","formato":"Botella 33 cl","uds":48,"minimo":12,"pvp":3.80,"coste":2.10,"descripcion":"Pale ale fresca, cítrica y muy bebible."},
      {"nombre":"Ría Pale Ale","tipo":"Pale ale","fabrica":"Cervexa da Ría","formato":"Lata 33 cl","uds":72,"minimo":24,"pvp":3.20,"coste":1.80,"descripcion":"Lata para la nevera y para llevar."},
      {"nombre":"Ría Pale Ale","tipo":"Pale ale","fabrica":"Cervexa da Ría","formato":"Barril 30 L","uds":2,"minimo":1,"pvp":0,"coste":95,"descripcion":"Formato barril para el grifo 1."},
      {"nombre":"Maruxeira IPA","tipo":"IPA","fabrica":"Maruxeira","formato":"Barril 30 L","uds":2,"minimo":1,"pvp":0,"coste":110,"descripcion":"IPA americana, tropical y seca."},
      {"nombre":"Maruxeira IPA","tipo":"IPA","fabrica":"Maruxeira","formato":"Botella 33 cl","uds":36,"minimo":12,"pvp":4.80,"coste":2.60,"descripcion":"Misma receta que el barril, para llevar."},
      {"nombre":"Maruxeira IPA","tipo":"IPA","fabrica":"Maruxeira","formato":"Lata 33 cl","uds":24,"minimo":12,"pvp":4.20,"coste":2.30,"descripcion":""},
      {"nombre":"Ribeira Stout","tipo":"Stout","fabrica":"Forxa de Ribeira","formato":"Barril 30 L","uds":1,"minimo":1,"pvp":0,"coste":105,"descripcion":"Stout de café y cacao, con final seco."},
      {"nombre":"Ribeira Stout","tipo":"Stout","fabrica":"Forxa de Ribeira","formato":"Botella 33 cl","uds":18,"minimo":12,"pvp":4.50,"coste":2.50,"descripcion":""},
      {"nombre":"Saison da ría","tipo":"Saison","fabrica":"A Ribeiraña","formato":"Botella 75 cl","uds":6,"minimo":6,"pvp":16.00,"coste":9.00,"descripcion":"Saison rústica, especiada y con mucha chispa."},
      {"nombre":"Froita Vermella","tipo":"Sour","fabrica":"Froita Brava","formato":"Botella 75 cl","uds":4,"minimo":6,"pvp":18.00,"coste":10.00,"descripcion":"Sour de framboesa, ácida y fresca."},
      {"nombre":"Vella Porter","tipo":"Porter","fabrica":"Vella Escola","formato":"Botella 33 cl","uds":24,"minimo":12,"pvp":5.50,"coste":3.10,"descripcion":"Porter de maltas tostadas y frutos secos."},
      {"nombre":"Lúpulo do Norte","tipo":"IPA","fabrica":"Costa Norte","formato":"Botella 33 cl","uds":0,"minimo":12,"pvp":4.60,"coste":2.40,"descripcion":"Agotada hasta el próximo pedido."},
      {"nombre":"Trigo da Illa","tipo":"Trigo","fabrica":"Illa Brew","formato":"Botella 33 cl","uds":30,"minimo":12,"pvp":4.20,"coste":2.20,"descripcion":"Trigo alemán con plátano y clavo."},
      {"nombre":"Lager de Beiramar","tipo":"Lager","fabrica":"Beiramar","formato":"Lata 33 cl","uds":96,"minimo":36,"pvp":2.90,"coste":1.50,"descripcion":"Lager limpia y directa."}
    ]
    $json$::jsonb) as x(
      nombre text, tipo text, fabrica text, formato text,
      uds numeric, minimo numeric, pvp numeric, coste numeric, descripcion text
    )
  loop
    insert into public.cervezas (nombre, tipo, fabrica, descripcion)
    values (r.nombre, r.tipo, r.fabrica, coalesce(r.descripcion, ''))
    on conflict (nombre, fabrica) do update
      set tipo = excluded.tipo,
          descripcion = case when excluded.descripcion <> '' then excluded.descripcion else public.cervezas.descripcion end
    returning id into v_cerveza;

    insert into public.existencias (cerveza_id, formato, minimo, pvp, coste)
    values (v_cerveza, r.formato, r.minimo, r.pvp, r.coste)
    on conflict (cerveza_id, formato) do update
      set minimo = excluded.minimo,
          pvp = case when excluded.pvp > 0 then excluded.pvp else public.existencias.pvp end,
          coste = case when excluded.coste > 0 then excluded.coste else public.existencias.coste end
    returning id into v_ex;

    if not exists (select 1 from public.movimientos_stock where existencia_id = v_ex) then
      if r.uds > 0 then
        insert into public.movimientos_stock (existencia_id, tipo, cantidad, motivo)
        values (v_ex, 'entrada', r.uds, 'Stock inicial');
      end if;
    end if;
  end loop;

  -- Grifos
  select e.id into v_ex
  from public.existencias e join public.cervezas c on c.id = e.cerveza_id
  where c.nombre = 'Ría Pale Ale' and c.fabrica = 'Cervexa da Ría' and e.formato = 'Barril 30 L';
  insert into public.grifos (n, existencia_id, restante_l, temperatura, precio_cata, precio_cana, precio_pinta)
  values (1, v_ex, 21.4, 4.2, 1.00, 1.60, 2.60)
  on conflict (n) do update set existencia_id = excluded.existencia_id, restante_l = excluded.restante_l,
    temperatura = excluded.temperatura, precio_cata = excluded.precio_cata,
    precio_cana = excluded.precio_cana, precio_pinta = excluded.precio_pinta;

  select e.id into v_ex
  from public.existencias e join public.cervezas c on c.id = e.cerveza_id
  where c.nombre = 'Maruxeira IPA' and c.fabrica = 'Maruxeira' and e.formato = 'Barril 30 L';
  insert into public.grifos (n, existencia_id, restante_l, temperatura, precio_cata, precio_cana, precio_pinta)
  values (2, v_ex, 12.3, 4.0, 1.20, 1.90, 3.10)
  on conflict (n) do update set existencia_id = excluded.existencia_id, restante_l = excluded.restante_l,
    temperatura = excluded.temperatura, precio_cata = excluded.precio_cata,
    precio_cana = excluded.precio_cana, precio_pinta = excluded.precio_pinta;

  select e.id into v_ex
  from public.existencias e join public.cervezas c on c.id = e.cerveza_id
  where c.nombre = 'Ribeira Stout' and c.fabrica = 'Forxa de Ribeira' and e.formato = 'Barril 30 L';
  insert into public.grifos (n, existencia_id, restante_l, temperatura, precio_cata, precio_cana, precio_pinta)
  values (3, v_ex, 3.2, 4.6, 1.30, 2.00, 3.20)
  on conflict (n) do update set existencia_id = excluded.existencia_id, restante_l = excluded.restante_l,
    temperatura = excluded.temperatura, precio_cata = excluded.precio_cata,
    precio_cana = excluded.precio_cana, precio_pinta = excluded.precio_pinta;

  insert into public.grifos (n, existencia_id, restante_l, precio_cata, precio_cana, precio_pinta)
  values (4, null, 0, 0, 0, 0)
  on conflict (n) do nothing;

  -- Catas de ejemplo
  if not exists (select 1 from public.catas) then
    insert into public.catas (titulo, descripcion, fecha, hora, plazas, precio_socio, precio_invitado)
    values
      ('Lúpulos del Pacífico · IPA americanas', 'Cata comparada de IPA americanas con guía de notas.', current_date + 6, '19:00', 20, 12, 18),
      ('Cervezas de abadía belgas', 'Dubbel, tripel y quadrupel.', current_date + 41, '19:00', 20, 12, 18),
      ('Maridaje con conservas de la ría', 'Cuatro pases con conservas artesanas.', current_date + 76, '19:30', 20, 15, 22),
      ('Cervezas ahumadas', 'Rauchbier y maltas ahumadas.', current_date + 104, '19:00', 20, 12, 18);
  end if;

  -- Votación de ejemplo
  if not exists (select 1 from public.votaciones) then
    insert into public.votaciones (pregunta, detalle, cierra)
    values (
      '¿Qué cerveza subimos al grifo 3 en diciembre?',
      'La más votada entra en el grifo 3 la semana del 21 de diciembre. Puedes cambiar tu voto hasta el cierre.',
      current_date + 16
    ) returning id into v_poll;

    insert into public.votacion_opciones (votacion_id, texto, orden) values
      (v_poll, 'Saison da ría', 1),
      (v_poll, 'West Coast IPA', 2),
      (v_poll, 'Stout con café', 3),
      (v_poll, 'Sour de frambuesa', 4);
  end if;
end $$;
