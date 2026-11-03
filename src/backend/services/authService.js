const bcrypt = require('bcrypt');

class AuthService {
    // Iniezione delle dipendenze (DIP): il Service richiede un repository generico, 
    // non importa se è MySQL, MongoDB o un Mock finto per i test.
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async login(username, password) {
        // Controllo validità input base
        if (!username || !password) {
            throw new Error('Username e password sono obbligatori.');
        }

        // Recupero utente dal DB
        const user = await this.userRepository.findByUsername(username);
        
        // FLUSSO DI ERRORE: Utente non trovato
        if (!user) {
            throw new Error('Credenziali non valide.');
        }

        // FLUSSO DI ERRORE: Password errata (usiamo bcrypt per la sicurezza)
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            throw new Error('Credenziali non valide.');
        }

        // FLUSSO POSITIVO: Login riuscito
        // Restituiamo i dati dell'utente, escludendo rigorosamente la password
        return {
            id: user.id,
            username: user.username,
            punti: user.punti
        };
    }
}

module.exports = AuthService;