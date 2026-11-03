class UserRepository {
    // Riceviamo la connessione DB dall'esterno (DIP)
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async findByUsername(username) {
        const query = 'SELECT * FROM utenti WHERE username = ?';
        // Utilizziamo un pool promise-based (es. mysql2/promise)
        const [rows] = await this.db.execute(query, [username]);
        
        return rows.length > 0 ? rows[0] : null;
    }
}

module.exports = UserRepository;