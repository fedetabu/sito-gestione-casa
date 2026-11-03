-- Creazione del Database
CREATE DATABASE IF NOT EXISTS coinquilini_app;
USE coinquilini_app;

-- Tabella Utenti
CREATE TABLE IF NOT EXISTS utenti (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    punti INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella Tasks (Bacheca Turni)
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    descrizione VARCHAR(255) NOT NULL,
    id_assegnatario INT NOT NULL,
    stato ENUM('da_fare', 'completato') DEFAULT 'da_fare',
    data_scadenza DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_assegnatario) REFERENCES utenti(id) ON DELETE CASCADE
);

-- Tabella Spesa
CREATE TABLE IF NOT EXISTS spesa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome_prodotto VARCHAR(100) NOT NULL,
    quantita INT DEFAULT 1,
    id_inserzionista INT NOT NULL,
    acquistato BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_inserzionista) REFERENCES utenti(id) ON DELETE CASCADE
);

-- Seeding iniziale degli utenti ****** esperimento ******
-- L'hash '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGGa.1sW' corrisponde a 'password123'
INSERT INTO utenti (username, password_hash, punti) VALUES 
('mario_rossi', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGGa.1sW', 0),
('luigi_verdi', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGGa.1sW', 0)
ON DUPLICATE KEY UPDATE username=username;