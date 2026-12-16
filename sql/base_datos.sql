-- En hosting compartido: crea la base en cPanel e importa este archivo desde phpMyAdmin.
CREATE TABLE IF NOT EXISTS usuarios (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre         VARCHAR(60)  NOT NULL,
  usuario        VARCHAR(30)  NOT NULL UNIQUE,
  clave_hash     VARCHAR(255) NOT NULL,
  intentos       INT UNSIGNED NOT NULL DEFAULT 0,
  ultimo_intento INT UNSIGNED NOT NULL DEFAULT 0,
  creado_en      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
