const bcrypt = require('bcrypt');
const AuthService = require('../../src/backend/services/authService');

// Disabilitiamo temporaneamente i console.error per tenere pulito l'output dei test (opzionale)
jest.spyOn(console, 'error').mockImplementation(() => {});

describe('AuthService - Caso d\'Uso: Login', () => {
    let authService;
    let mockUserRepository;

    // Prima di ogni test, resettiamo i mock e ricreiamo il service
    beforeEach(() => {
        // Creiamo un Finto Repository con Jest
        mockUserRepository = {
            findByUsername: jest.fn()
        };

        // Iniezione del finto repository nel Service
        authService = new AuthService(mockUserRepository);
    });

    afterEach(() => {
        jest.clearAllMocks(); // Puliamo lo stato dei mock dopo ogni test
    });

    // -------------------------------------------------------------------------
    // FLUSSO POSITIVO
    // -------------------------------------------------------------------------
    it('deve restituire i dati utente escludendo la password se le credenziali sono corrette', async () => {
        // Arrange (Preparazione)
        const mockUser = { 
            id: 1, 
            username: 'mario_rossi', 
            password_hash: 'hash_finto', 
            punti: 10 
        };
        // Istruiamo il finto DB a restituire l'utente
        mockUserRepository.findByUsername.mockResolvedValue(mockUser); 
        // Istruiamo bcrypt a confermare che la password coincide
        jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);

        // Act (Azione)
        const result = await authService.login('mario_rossi', 'password123');

        // Assert (Verifica)
        expect(mockUserRepository.findByUsername).toHaveBeenCalledWith('mario_rossi');
        expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hash_finto');
        expect(result).toEqual({
            id: 1,
            username: 'mario_rossi',
            punti: 10
        });
    });

    // -------------------------------------------------------------------------
    // FLUSSI DI ERRORE
    // -------------------------------------------------------------------------
    it('deve lanciare un errore se username o password sono mancanti', async () => {
        // Act & Assert
        await expect(authService.login('', 'password123')).rejects.toThrow('Username e password sono obbligatori.');
        await expect(authService.login('mario_rossi', '')).rejects.toThrow('Username e password sono obbligatori.');
        
        // Il DB non deve nemmeno essere interrogato
        expect(mockUserRepository.findByUsername).not.toHaveBeenCalled();
    });

    it('deve lanciare un errore se l\'utente non esiste nel database', async () => {
        // Arrange: Il DB non trova l'utente (restituisce null)
        mockUserRepository.findByUsername.mockResolvedValue(null);

        // Act & Assert
        await expect(authService.login('utente_inesistente', 'pass123')).rejects.toThrow('Credenziali non valide.');
        
        // bcrypt non deve essere chiamato se l'utente non esiste (ottimizzazione)
        expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('deve lanciare un errore se la password non è corretta', async () => {
        // Arrange: Il DB trova l'utente, ma bcrypt fallisce il match
        const mockUser = { id: 1, username: 'mario_rossi', password_hash: 'hash_finto' };
        mockUserRepository.findByUsername.mockResolvedValue(mockUser);
        jest.spyOn(bcrypt, 'compare').mockResolvedValue(false); // <-- bcrypt dice NO

        // Act & Assert
        await expect(authService.login('mario_rossi', 'password_sbagliata')).rejects.toThrow('Credenziali non valide.');
    });
});