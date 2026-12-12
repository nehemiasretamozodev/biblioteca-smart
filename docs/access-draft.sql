-- BORRADOR PARA DESARROLLO AISLADO. NO EJECUTAR EN PRODUCCIÓN.
-- Requiere schema-draft.sql y los esquemas estándar Auth y Storage de Supabase.
-- Funciones obtenidas de las definiciones verificadas; permisos y políticas propuestos.
-- No contiene datos reales ni credenciales. No se ha ejecutado.
BEGIN;

CREATE OR REPLACE FUNCTION public.es_bibliotecario()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
    select exists (
        select 1
        from public.bibliotecarios
        where user_id = (select auth.uid())
    );
$function$;

CREATE OR REPLACE FUNCTION public.obtener_lectores()
 RETURNS TABLE(id uuid, email text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin

    if not exists (
        select 1
        from public.bibliotecarios b
        where b.user_id = auth.uid()
    ) then
        raise exception 'Acceso no autorizado';
    end if;

    return query
    select u.id, u.email::text
    from auth.users u
    where u.email is not null
    and not exists (
        select 1
        from public.bibliotecarios b
        where b.user_id = u.id
    )
    order by u.email;

end;
$function$;

CREATE OR REPLACE FUNCTION public.registrar_devolucion(p_prestamo_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_libro_id uuid;
    v_estado text;
    v_hoy date :=
        timezone('America/Lima', now())::date;

begin

    -- Verificar permisos

    if not exists (
        select 1
        from public.bibliotecarios
        where user_id = auth.uid()
    ) then
        raise exception 'Acceso no autorizado';
    end if;

    -- Bloquear prestamo

    select libro_id, estado
    into v_libro_id, v_estado
    from public.prestamos
    where id = p_prestamo_id
    for update;

    if not found then
        raise exception 'Prestamo no encontrado';
    end if;

    if v_estado = 'devuelto' then
        raise exception 'El libro ya fue devuelto';
    end if;

    -- Actualizar prestamo

    update public.prestamos
    set
        estado = 'devuelto',
        fecha_devolucion = v_hoy
    where id = p_prestamo_id;

    -- Recuperar ejemplar

    update public.libros
    set
        cantidad = cantidad + 1,
        estado = 'disponible'
    where id = v_libro_id;

end;
$function$;

CREATE OR REPLACE FUNCTION public.registrar_prestamo(p_libro_id uuid, p_usuario_id uuid, p_fecha_limite date)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_cantidad integer;
    v_estado text;
    v_prestamo_id uuid;
    v_hoy date :=
        timezone('America/Lima', now())::date;

begin

    -- Verificar permisos

    if not exists (
        select 1
        from public.bibliotecarios
        where user_id = auth.uid()
    ) then
        raise exception 'Acceso no autorizado';
    end if;

    -- Validar fecha

    if p_fecha_limite is null
        or p_fecha_limite < v_hoy then
        raise exception 'Fecha limite no valida';
    end if;

    -- Verificar lector

    if not exists (
        select 1
        from auth.users u
        where u.id = p_usuario_id
        and not exists (
            select 1
            from public.bibliotecarios b
            where b.user_id = u.id
        )
    ) then
        raise exception 'Lector no valido';
    end if;

    -- Bloquear el libro durante la operacion

    select cantidad, estado
    into v_cantidad, v_estado
    from public.libros
    where id = p_libro_id
    for update;

    if not found then
        raise exception 'Libro no encontrado';
    end if;

    if v_cantidad <= 0
        or v_estado <> 'disponible' then
        raise exception 'No hay ejemplares disponibles';
    end if;

    -- Registrar prestamo

    insert into public.prestamos (
        libro_id,
        usuario_id,
        fecha_prestamo,
        fecha_limite,
        estado
    )
    values (
        p_libro_id,
        p_usuario_id,
        v_hoy,
        p_fecha_limite,
        'prestado'
    )
    returning id into v_prestamo_id;

    -- Descontar ejemplar

    update public.libros
    set
        cantidad = cantidad - 1,
        estado = case
            when cantidad - 1 = 0
            then 'no_disponible'
            else 'disponible'
        end
    where id = p_libro_id;

    return v_prestamo_id;

end;
$function$;

REVOKE ALL ON FUNCTION public.es_bibliotecario(), public.obtener_lectores(), public.registrar_prestamo(uuid,uuid,date), public.registrar_devolucion(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.es_bibliotecario(), public.obtener_lectores(), public.registrar_prestamo(uuid,uuid,date), public.registrar_devolucion(uuid) TO authenticated;
-- Las funciones SECURITY DEFINER conservan las verificaciones internas de autorización.
-- Probar en aislamiento y revisar los avisos de seguridad antes de publicar.

GRANT SELECT ON public.bibliotecarios, public.categorias, public.libros, public.prestamos TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categorias, public.libros TO authenticated;

CREATE POLICY bibliotecario_propio ON public.bibliotecarios FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY categorias_lectura ON public.categorias FOR SELECT TO authenticated USING ((SELECT auth.uid()) IS NOT NULL);
CREATE POLICY categorias_gestion ON public.categorias FOR ALL TO authenticated USING ((SELECT public.es_bibliotecario())) WITH CHECK ((SELECT public.es_bibliotecario()));
CREATE POLICY libros_lectura ON public.libros FOR SELECT TO authenticated USING ((SELECT auth.uid()) IS NOT NULL);
CREATE POLICY libros_gestion ON public.libros FOR ALL TO authenticated USING ((SELECT public.es_bibliotecario())) WITH CHECK ((SELECT public.es_bibliotecario()));
CREATE POLICY prestamos_lectura ON public.prestamos FOR SELECT TO authenticated USING (usuario_id = (SELECT auth.uid()) OR (SELECT public.es_bibliotecario()));

-- Las escrituras de préstamos quedan reservadas a las funciones autorizadas.
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
VALUES ('portadas-libros','portadas-libros',false,2097152,ARRAY['image/jpeg','image/png','image/webp']);

CREATE POLICY biblioteca_portadas_lectura ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'portadas-libros' AND (SELECT auth.uid()) IS NOT NULL);
CREATE POLICY biblioteca_portadas_insertar ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'portadas-libros' AND (SELECT public.es_bibliotecario()));
CREATE POLICY biblioteca_portadas_actualizar ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'portadas-libros' AND (SELECT public.es_bibliotecario())) WITH CHECK (bucket_id = 'portadas-libros' AND (SELECT public.es_bibliotecario()));

COMMIT;
-- Pendientes: alta de cuentas ficticias por el administrador, configurar Auth,
-- confirmar permisos de Storage y API, y probar acceso, denegaciones y concurrencia.
