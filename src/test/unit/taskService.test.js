const TaskService = require('../../src/backend/services/taskService');

describe('TaskService - Caso d\'Uso: Completamento Task', () => {
    let taskService;
    let mockTaskRepository;

    beforeEach(() => {
        // Creiamo il finto repository (Mock) con Jest
        mockTaskRepository = {
            findById: jest.fn(),
            completeAndAwardPoints: jest.fn()
        };

        // Iniezione delle dipendenze (DIP)
        taskService = new TaskService(mockTaskRepository);
    });

    afterEach(() => {
        jest.clearAllMocks(); // Puliamo i mock tra un test e l'altro per evitare accavallamenti
    });

    // -------------------------------------------------------------------------
    // FLUSSO POSITIVO
    // -------------------------------------------------------------------------
    it('deve completare il task e assegnare i punti se l\'utente è l\'assegnatario', async () => {
        // Arrange
        const taskId = 1;
        const requestingUserId = 42;
        const mockTask = {
            id: taskId,
            id_assegnatario: requestingUserId,
            stato: 'da_fare'
        };
        
        // Il DB trova il task corretto
        mockTaskRepository.findById.mockResolvedValue(mockTask);
        // La transazione va a buon fine (non restituisce nulla, ma non lancia errori)
        mockTaskRepository.completeAndAwardPoints.mockResolvedValue();

        // Act
        const result = await taskService.completeTask(taskId, requestingUserId);

        // Assert
        expect(mockTaskRepository.findById).toHaveBeenCalledWith(taskId);
        expect(mockTaskRepository.completeAndAwardPoints).toHaveBeenCalledWith(taskId, requestingUserId, 10); // 10 è la costante POINTS_PER_TASK
        expect(result).toEqual({
            taskId: taskId,
            nuovoStato: 'completato',
            puntiAssegnati: 10
        });
    });

    // -------------------------------------------------------------------------
    // FLUSSI DI ERRORE E SICUREZZA
    // -------------------------------------------------------------------------
    it('deve lanciare un errore se il task non esiste', async () => {
        // Arrange
        mockTaskRepository.findById.mockResolvedValue(null);

        // Act & Assert
        await expect(taskService.completeTask(999, 42)).rejects.toThrow('Task non trovato.');
        
        // Assicuriamoci che il DB non venga MAI aggiornato se il task non esiste
        expect(mockTaskRepository.completeAndAwardPoints).not.toHaveBeenCalled();
    });

    it('deve lanciare un errore se il task è già completato', async () => {
        // Arrange
        const mockTask = {
            id: 1,
            id_assegnatario: 42,
            stato: 'completato' // Stato invalido per questa operazione
        };
        mockTaskRepository.findById.mockResolvedValue(mockTask);

        // Act & Assert
        await expect(taskService.completeTask(1, 42)).rejects.toThrow('Il task è già stato completato.');
        expect(mockTaskRepository.completeAndAwardPoints).not.toHaveBeenCalled();
    });

    it('SICUREZZA: deve bloccare il tentativo se l\'utente non è l\'assegnatario del task', async () => {
        // Arrange
        const mockTask = {
            id: 1,
            id_assegnatario: 10, // Il task appartiene all'utente 10...
            stato: 'da_fare'
        };
        mockTaskRepository.findById.mockResolvedValue(mockTask);

        const maliciuosUserId = 42; // ...ma l'utente 42 prova a completarlo

        // Act & Assert
        await expect(taskService.completeTask(1, maliciuosUserId))
            .rejects.toThrow('Non sei autorizzato a completare il task di un altro utente.');
        
        // Verifica cruciale: il DB non deve essere stato toccato
        expect(mockTaskRepository.completeAndAwardPoints).not.toHaveBeenCalled();
    });
});