class TaskRepository {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    // Estrae il task per permettere al Service di fare le verifiche
    async findById(taskId) {
        const query = 'SELECT * FROM tasks WHERE id = ?';
        const [rows] = await this.db.execute(query, [taskId]);
        return rows.length > 0 ? rows[0] : null;
    }

    // Transazione atomica: aggiorna lo stato del task E incrementa i punti.
    // Se una delle due operazioni fallisce, nessuna delle due viene salvata (Rollback).
    async completeAndAwardPoints(taskId, userId, pointsToAward) {
        const connection = await this.db.getConnection();
        
        try {
            await connection.beginTransaction();

            // 1. Segna il task come completato
            await connection.execute(
                'UPDATE tasks SET stato = ? WHERE id = ?', 
                ['completato', taskId]
            );

            // 2. Aggiunge i punti all'utente
            await connection.execute(
                'UPDATE utenti SET punti = punti + ? WHERE id = ?', 
                [pointsToAward, userId]
            );

            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error; // Rilanciamo l'errore per farlo gestire dai livelli superiori
        } finally {
            connection.release(); // Rilasciamo la connessione al pool
        }
    }
}

module.exports = TaskRepository;