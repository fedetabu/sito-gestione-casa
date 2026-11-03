class TaskService {
    constructor(taskRepository) {
        this.taskRepository = taskRepository;
        this.POINTS_PER_TASK = 10; // Costante di dominio, modificabile facilmente (OCP)
    }

    async completeTask(taskId, requestingUserId) {
        // 1. Recupero il task
        const task = await this.taskRepository.findById(taskId);
        
        // FLUSSO DI ERRORE: Il task non esiste
        if (!task) {
            throw new Error('Task non trovato.');
        }

        // FLUSSO DI ERRORE (Extra per robustezza): Task già completato
        if (task.stato === 'completato') {
            throw new Error('Il task è già stato completato.');
        }

        // FLUSSO DI ERRORE PRINCIPALE (Requisito di sicurezza richiesto):
        // L'utente loggato sta tentando di completare il task di un altro
        if (task.id_assegnatario !== requestingUserId) {
            throw new Error('Non sei autorizzato a completare il task di un altro utente.');
        }

        // FLUSSO POSITIVO: Controlli passati, salvo sul DB assegnando i punti
        await this.taskRepository.completeAndAwardPoints(taskId, requestingUserId, this.POINTS_PER_TASK);

        return {
            taskId: taskId,
            nuovoStato: 'completato',
            puntiAssegnati: this.POINTS_PER_TASK
        };
    }
}

module.exports = TaskService;