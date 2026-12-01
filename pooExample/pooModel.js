import { pool } from '../config/database.js';

export class JogoModel {
    // Atributos privados (Encapsulamento)
    id;
    nome;
    precoBase;
    plataforma;

    constructor({ id = null, nome, precoBase, plataforma }) {
        this.id = id;
        this.nome = nome;             // Aciona o setter com validação
        this.precoBase = precoBase;   // Aciona o setter com validação
        this.plataforma = plataforma; // Aciona o setter com validação
    }

    // Getters e Setters com regras de integridade
    get id() { return this.id; }
    
    get nome() { return this.nome; }
    set nome(valor) {
        if (!valor || valor.trim().length < 2) {
            throw new Error("O nome do jogo deve ter pelo menos 2 caracteres.");
        }
        this.nome = valor.trim();
    }

    get precoBase() { return this.precoBase; }
    set precoBase(valor) {
        if (valor === undefined || valor <= 0) {
            throw new Error("O preço base deve ser maior que zero.");
        }
        this.precoBase = Number(valor);
    }

    get plataforma() { return this.plataforma; }
    set plataforma(valor) {
        if (!valor) {
            throw new Error("A plataforma é obrigatória.");
        }
        this.plataforma = valor.trim();
    }

    // Método de instância para salvar no MySQL
    async salvar() {
        // Uso de '?' (Prepared Statements) previne ataques de SQL Injection
        const sql = `
            INSERT INTO jogos (nome, preco_base, plataforma) 
            VALUES (?, ?, ?)
        `;
        const valores = [this.nome, this.precoBase, this.plataforma];

        const [resultado] = await pool.execute(sql, valores);
        this.id = resultado.insertId;

        return this.toJSON();
    }

    // Método estático (Static) para buscar todos os registros sem precisar instanciar um Jogo antes
    static async listarTodos() {
        const sql = "SELECT id, nome, preco_base AS precoBase, plataforma FROM jogos";
        const [linhas] = await pool.query(sql);
        return linhas;
    }

    toJSON() {
        return {
            id: this.id,
            nome: this.nome,
            precoBase: this.precoBase,
            plataforma: this.plataforma
        };
    }
}