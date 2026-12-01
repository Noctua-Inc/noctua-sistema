import { JogoModel } from '../models/JogoModel.js';

export class JogoController {
    
    // Método para lidar com POST /api/jogos
    async criar(req, res) {
        try {
            // 1. Extrai os dados enviados pelo Front-end no body
            const { nome, precoBase, plataforma } = req.body;

            // 2. Instancia o Model (as validações do construtor/setters rodam aqui)
            const novoJogo = new JogoModel({ nome, precoBase, plataforma });

            // 3. Persiste no banco de dados MySQL
            const jogoSalvo = await novoJogo.salvar();

            // 4. Retorna HTTP 201 (Created) com o objeto criado
            return res.status(201).json({
                mensagem: "Jogo cadastrado com sucesso!",
                dados: jogoSalvo
            });

        } catch (erro) {
            // Se foi erro de validação do nosso Model, retorna 400 (Bad Request)
            if (erro.message.includes("deve ter") || erro.message.includes("maior que zero") || erro.message.includes("obrigatória")) {
                return res.status(400).json({ erro: erro.message });
            }

            // Se foi erro inesperado de banco ou servidor, retorna 500
            console.error("[Erro Interno]:", erro);
            return res.status(500).json({ erro: "Erro interno ao processar a solicitação." });
        }
    }

    // Método para lidar com GET /api/jogos
    async listar(req, res) {
        try {
            // Chama o método estático diretamente na classe JogoModel
            const jogos = await JogoModel.listarTodos();
            return res.status(200).json(jogos);
        } catch (erro) {
            console.error("[Erro Interno]:", erro);
            return res.status(500).json({ erro: "Erro ao buscar jogos no banco de dados." });
        }
    }
}