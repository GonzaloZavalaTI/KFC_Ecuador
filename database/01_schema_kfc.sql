/* ============================================================================
PROYECTO: KIOSCOS DISTRIBUIDOS KFC ECUADOR (SIERRA / COSTA / ORIENTE)
MOTOR:    Microsoft SQL Server 2022 / Azure SQL Database / Amazon RDS
ARCHIVO:  01_schema_kfc.sql (Estructura de tablas, PKs, FKs, Índices)
============================================================================ */

-- 1. Eliminación segura en orden inverso (útil si necesitas reiniciar el esquema)
DROP TABLE IF EXISTS dbo.detalle_factura;

DROP TABLE IF EXISTS dbo.cabecera_factura;

DROP TABLE IF EXISTS dbo.producto_grupo_opcion;

DROP TABLE IF EXISTS dbo.opcion_producto;

DROP TABLE IF EXISTS dbo.grupo_opcion;

DROP TABLE IF EXISTS dbo.producto;

DROP TABLE IF EXISTS dbo.categoria_menu;

DROP TABLE IF EXISTS dbo.cliente;

DROP TABLE IF EXISTS dbo.empleado;

DROP TABLE IF EXISTS dbo.forma_pago;

DROP TABLE IF EXISTS dbo.kiosko;
GO

/* ============================================================================
BLOQUE 1: CATÁLOGO Y PERSONALIZACIÓN (IDs fijos idénticos en los 3 nodos)
============================================================================ */

CREATE TABLE dbo.categoria_menu (
    id_categoria INT NOT NULL,
    nombre_categoria NVARCHAR (100) NOT NULL,
    icono_url NVARCHAR (255) NULL,
    orden_pantalla INT NOT NULL DEFAULT 1,
    estado_activo BIT NOT NULL DEFAULT 1,
    CONSTRAINT pk_categoria_menu PRIMARY KEY CLUSTERED (id_categoria)
);
GO

CREATE TABLE dbo.producto (
    id_producto INT NOT NULL,
    id_categoria INT NOT NULL,
    nombre_producto NVARCHAR (150) NOT NULL,
    descripcion NVARCHAR (300) NULL,
    precio_base DECIMAL(10, 2) NOT NULL,
    imagen_url NVARCHAR (255) NULL,
    es_combo BIT NOT NULL DEFAULT 0, -- 1 = Abre modal de personalización
    es_adicional BIT NOT NULL DEFAULT 0, -- 1 = Extra / Adicional
    es_upsell BIT NOT NULL DEFAULT 0, -- 1 = Se sugiere antes de pagar
    estado_activo BIT NOT NULL DEFAULT 1,
    CONSTRAINT pk_producto PRIMARY KEY CLUSTERED (id_producto),
    CONSTRAINT fk_producto_categoria FOREIGN KEY (id_categoria) REFERENCES dbo.categoria_menu (id_categoria),
    CONSTRAINT ck_producto_precio CHECK (precio_base >= 0)
);
GO

CREATE TABLE dbo.grupo_opcion (
    id_grupo_opcion INT NOT NULL,
    nombre_grupo NVARCHAR (100) NOT NULL, -- Ej: 'Tipo de Presa', 'Acompañamiento', 'Bebida'
    es_obligatorio BIT NOT NULL DEFAULT 1,
    max_selecciones INT NOT NULL DEFAULT 1, -- 1 = Radio button, >1 = Checkboxes
    CONSTRAINT pk_grupo_opcion PRIMARY KEY CLUSTERED (id_grupo_opcion)
);
GO

CREATE TABLE dbo.opcion_producto (
    id_opcion INT NOT NULL,
    id_grupo_opcion INT NOT NULL,
    nombre_opcion NVARCHAR (100) NOT NULL, -- Ej: 'Original', 'Crispy', 'Papas Grandes'
    precio_adicional DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    estado_activo BIT NOT NULL DEFAULT 1,
    CONSTRAINT pk_opcion_producto PRIMARY KEY CLUSTERED (id_opcion),
    CONSTRAINT fk_opcion_grupo FOREIGN KEY (id_grupo_opcion) REFERENCES dbo.grupo_opcion (id_grupo_opcion),
    CONSTRAINT ck_opcion_precio CHECK (precio_adicional >= 0)
);
GO

CREATE TABLE dbo.producto_grupo_opcion (
    id_producto INT NOT NULL,
    id_grupo_opcion INT NOT NULL,
    orden_paso INT NOT NULL DEFAULT 1, -- Orden en el modal táctil (Paso 1, Paso 2...)
    CONSTRAINT pk_producto_grupo_opcion PRIMARY KEY CLUSTERED (id_producto, id_grupo_opcion),
    CONSTRAINT fk_pgo_producto FOREIGN KEY (id_producto) REFERENCES dbo.producto (id_producto),
    CONSTRAINT fk_pgo_grupo FOREIGN KEY (id_grupo_opcion) REFERENCES dbo.grupo_opcion (id_grupo_opcion)
);
GO

CREATE TABLE dbo.forma_pago (
    id_forma_pago INT NOT NULL,
    nombre_metodo NVARCHAR (100) NOT NULL,
    descripcion_metodo NVARCHAR (200) NULL,
    requiere_caja BIT NOT NULL DEFAULT 0, -- 1 = Efectivo (paga en mostrador)
    estado_activo BIT NOT NULL DEFAULT 1,
    CONSTRAINT pk_forma_pago PRIMARY KEY CLUSTERED (id_forma_pago)
);
GO

/* ============================================================================
BLOQUE 2: OPERACIÓN REGIONAL (Kioscos, Empleados, Clientes)
============================================================================ */

CREATE TABLE dbo.kiosko (
    id_kiosko NVARCHAR (20) NOT NULL, -- Ej: 'SIE-QUI-K01', 'COS-GYE-K01', 'ORI-PUY-K01'
    region NVARCHAR (20) NOT NULL, -- 'SIERRA', 'COSTA', 'ORIENTE'
    ciudad NVARCHAR (60) NOT NULL,
    local_kfc NVARCHAR (100) NOT NULL,
    direccion_local NVARCHAR (200) NULL,
    codigo_establecimiento CHAR(3) NOT NULL DEFAULT '001', -- Para factura SRI
    punto_emision CHAR(3) NOT NULL DEFAULT '001', -- Para factura SRI
    estado NVARCHAR (30) NOT NULL DEFAULT N'Activo',
    CONSTRAINT pk_kiosko PRIMARY KEY CLUSTERED (id_kiosko),
    CONSTRAINT ck_kiosko_region CHECK (
        region IN (
            N'SIERRA',
            N'COSTA',
            N'ORIENTE'
        )
    ),
    CONSTRAINT ck_kiosko_estado CHECK (
        estado IN (
            N'Activo',
            N'Inactivo',
            N'Mantenimiento'
        )
    )
);
GO

CREATE TABLE dbo.empleado (
    id_empleado INT IDENTITY (1, 1) NOT NULL,
    id_kiosko NVARCHAR (20) NULL, -- Local/Kiosko al que da soporte
    cedula NVARCHAR (20) NOT NULL,
    nombre NVARCHAR (100) NOT NULL,
    apellido NVARCHAR (100) NOT NULL,
    cargo NVARCHAR (100) NOT NULL DEFAULT N'Cajero',
    estado_activo BIT NOT NULL DEFAULT 1,
    CONSTRAINT pk_empleado PRIMARY KEY CLUSTERED (id_empleado),
    CONSTRAINT uq_empleado_cedula UNIQUE (cedula),
    CONSTRAINT fk_empleado_kiosko FOREIGN KEY (id_kiosko) REFERENCES dbo.kiosko (id_kiosko)
);
GO

CREATE TABLE dbo.cliente (
    id_cliente INT IDENTITY (1, 1) NOT NULL,
    tipo_identificacion NVARCHAR (25) NOT NULL, -- 'Consumidor Final', 'Cedula', 'RUC', 'Pasaporte'
    identificacion NVARCHAR (20) NOT NULL,
    nombre NVARCHAR (150) NOT NULL,
    telefono NVARCHAR (20) NULL,
    direccion NVARCHAR (250) NULL,
    correo NVARCHAR (100) NULL,
    fecha_registro DATETIME2 NOT NULL DEFAULT SYSDATETIME (),
    CONSTRAINT pk_cliente PRIMARY KEY CLUSTERED (id_cliente),
    CONSTRAINT uq_cliente_identificacion UNIQUE (identificacion),
    CONSTRAINT ck_cliente_tipo_id CHECK (
        tipo_identificacion IN (
            N'Consumidor Final',
            N'Cedula',
            N'RUC',
            N'Pasaporte'
        )
    )
);
GO

/* ============================================================================
BLOQUE 3: FACTURACIÓN Y PEDIDOS (Entidades centrales requeridas)
============================================================================ */

CREATE TABLE dbo.cabecera_factura (
    id_factura INT IDENTITY (1, 1) NOT NULL,
    numero_orden NVARCHAR (15) NOT NULL, -- Ej: 'S-001', 'C-001', 'O-001'
    numero_factura NVARCHAR (20) NOT NULL, -- Formato SRI: '001-001-000000001'
    clave_acceso NVARCHAR (50) NOT NULL, -- Clave de 49 dígitos SRI
    id_kiosko NVARCHAR (20) NOT NULL,
    id_cliente INT NOT NULL,
    id_forma_pago INT NOT NULL,
    id_empleado INT NULL, -- NULL si es 100% autoservicio; ID si interviene caja
    tipo_consumo NVARCHAR (30) NOT NULL, -- 'Comer Aquí' o 'Para Llevar'
    fecha_hora DATETIME2 NOT NULL DEFAULT SYSDATETIME (),
    subtotal DECIMAL(10, 2) NOT NULL,
    porcentaje_iva DECIMAL(5, 2) NOT NULL DEFAULT 15.00, -- IVA vigente Ecuador 15%
    iva DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    estado_orden NVARCHAR (30) NOT NULL DEFAULT N'En Preparación',
    CONSTRAINT pk_cabecera_factura PRIMARY KEY CLUSTERED (id_factura),
    CONSTRAINT uq_cabecera_numero_orden UNIQUE (numero_orden),
    CONSTRAINT uq_cabecera_clave_acceso UNIQUE (clave_acceso),
    CONSTRAINT fk_cabecera_kiosko FOREIGN KEY (id_kiosko) REFERENCES dbo.kiosko (id_kiosko),
    CONSTRAINT fk_cabecera_cliente FOREIGN KEY (id_cliente) REFERENCES dbo.cliente (id_cliente),
    CONSTRAINT fk_cabecera_forma_pago FOREIGN KEY (id_forma_pago) REFERENCES dbo.forma_pago (id_forma_pago),
    CONSTRAINT fk_cabecera_empleado FOREIGN KEY (id_empleado) REFERENCES dbo.empleado (id_empleado),
    CONSTRAINT ck_cabecera_tipo_consumo CHECK (
        tipo_consumo IN (N'Comer Aquí', N'Para Llevar')
    ),
    CONSTRAINT ck_cabecera_estado_orden CHECK (
        estado_orden IN (
            N'Pendiente Pago',
            N'En Preparación',
            N'Listo',
            N'Entregado',
            N'Cancelado'
        )
    ),
    CONSTRAINT ck_cabecera_montos CHECK (
        subtotal >= 0
        AND iva >= 0
        AND total >= 0
    )
);
GO

CREATE TABLE dbo.detalle_factura (
    id_detalle INT IDENTITY (1, 1) NOT NULL,
    id_factura INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL, -- Precio base + recargos de opciones
    total_linea DECIMAL(10, 2) NOT NULL, -- cantidad * precio_unitario
    descripcion_personalizada NVARCHAR (350) NULL, -- Ej: 'Presa: Crispy | Acomp: Papas Grandes (+$0.75) | Bebida: Pepsi'
    CONSTRAINT pk_detalle_factura PRIMARY KEY CLUSTERED (id_detalle),
    CONSTRAINT fk_detalle_cabecera FOREIGN KEY (id_factura) REFERENCES dbo.cabecera_factura (id_factura) ON DELETE CASCADE,
    CONSTRAINT fk_detalle_producto FOREIGN KEY (id_producto) REFERENCES dbo.producto (id_producto),
    CONSTRAINT ck_detalle_cantidad CHECK (cantidad > 0),
    CONSTRAINT ck_detalle_montos CHECK (
        precio_unitario >= 0
        AND total_linea >= 0
    )
);
GO

/* ============================================================================
ÍNDICES DE RENDIMIENTO (Para consultas del Backend y consultas distribuidas)
============================================================================ */

CREATE INDEX ix_producto_categoria ON dbo.producto (id_categoria);

CREATE INDEX ix_opcion_grupo ON dbo.opcion_producto (id_grupo_opcion);

CREATE INDEX ix_cabecera_kiosko_fecha ON dbo.cabecera_factura (id_kiosko, fecha_hora DESC);

CREATE INDEX ix_cabecera_cliente ON dbo.cabecera_factura (id_cliente);

CREATE INDEX ix_cabecera_estado ON dbo.cabecera_factura (estado_orden);

CREATE INDEX ix_detalle_factura ON dbo.detalle_factura (id_factura);

CREATE INDEX ix_detalle_producto ON dbo.detalle_factura (id_producto);
GO