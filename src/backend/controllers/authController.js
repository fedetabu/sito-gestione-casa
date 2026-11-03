class AuthController {
    constructor(authService) {
        this.authService = authService;
    }

    async login(req, res) {
        try {
            const { username, password } = req.body;
            
            // Esecuzione del caso d'uso
            const userData = await this.authService.login(username, password);
            
            // Risposta flusso positivo
            res.status(200).json({
                success: true,
                message: 'Login effettuato con successo',
                data: userData
            });

        } catch (error) {
            // Gestione dei flussi di errore specifici del dominio
            if (error.message === 'Credenziali non valide.' || error.message === 'Username e password sono obbligatori.') {
                return res.status(401).json({ success: false, message: error.message });
            }
            
            // Errore imprevisto lato server
            console.error('Errore durante il login:', error);
            res.status(500).json({ success: false, message: 'Errore interno del server' });
        }
    }
}

module.exports = AuthController;