class TaskController {
    constructor(taskService) {
        this.taskService = taskService;
    }

    async completeTask(req, res) {
        try {
            // Estrae l'ID del task dall'URL (es: /api/tasks/5/complete)
            const taskId = parseInt(req.params.id, 10);
            
            // Estrae l'ID dell'utente loggato (impostato in precedenza da un middleware auth)
            const requestingUserId = req.user.id;

            // Esecuzione del caso d'uso
            const result = await this.taskService.completeTask(taskId, requestingUserId);

            // Risposta di successo
            res.status(200).json({
                success: true,
                message: 'Task completato con successo!',
                data: result
            });

        } catch (error) {
            // Mappatura degli errori di dominio in codici HTTP
            if (error.message === 'Non sei autorizzato a completare il task di un altro utente.') {
                return res.status(403).json({ success: false, message: error.message });
            }
            
            if (error.message === 'Task non trovato.' || error.message === 'Il task è già stato completato.') {
                return res.status(400).json({ success: false, message: error.message });
            }

            console.error('Errore durante il completamento del task:', error);
            res.status(500).json({ success: false, message: 'Errore interno del server' });
        }
    }
}

module.exports = TaskController;