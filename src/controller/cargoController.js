import CargoModel from '../model/cargoModel.js';

export class CargoController {
    async listar(req, res) {
        try {
            const idEmpresa = req.params.id;
            const rows = await CargoModel.listar(idEmpresa);
            const cargos = {};

            for (let i = 0; i < rows.length; i++) {
                const row = rows[i];
                
                if (!cargos[row.id_cargo]){
                    cargos[row.id_cargo] = {
                        id_cargo: row.id_cargo,
                        nome_cargo: row.nome_cargo,
                        permissoes: []
                    }
                }

                if (row.permissoes !== null) {
                    cargos[row.id_cargo].permissoes.push(row.id_permissao)
                }
            }

            res.json(Object.values(cargos));
        } catch (err) {
            console.error(err);
            res.status(500).json({
                erro: 'Erro ao buscar cargos.'
            });
        }
    }

    async atualizar(req, res) {
        try {
            const idCargo = req.params.id;
            const {nome_cargo, permissoes} = req.body;

            await CargoModel.atualizar(idCargo, nome_cargo, permissoes)

            res.status(200).json({
                mensagem: 'Cargo atualizado com sucesso!'
            })

        } catch (error) {
            console.log(error)
            res.status(500).json({
                mensagem: 'Erro ao atualizar usuário!'
            })
        }
    }

    async deletar(req, res) {
        try {
            const idCargo = req.params.id;

            await CargoModel.deletar(idCargo);
            res.status(204).send()
        } catch (error) {
            console.log(error)
            res.status(500).json({
                mensagem: 'Erro ao excluir cargo.'
            })
        }
    }

    async criar(req, res) {
        try {
            const { nome_cargo, permissoes } = req.body;
            const idEmpresa = req.params.id;

            const idCargo = await CargoModel.criar(nome_cargo, permissoes, idEmpresa);

            res.status(201).json({
                mensagem: 'Cargo criado com sucesso!',
                idCargo: idCargo
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                erro: 'Erro ao criar cargo.'
            });
        }
    }

    async buscarPermissoes(req, res) {
        try {
            const {idCargo, idEmpresa} = req.params;

            const rows = await CargoModel.buscarPermissoes(idCargo, idEmpresa);
            const permissoes = [];

            for (let i = 0; i < rows.length; i++) {
                const row = rows[i];
                permissoes.push(row.id_permissao)
            }

            res.status(200).json({
                mensagem: 'Permissões enviadas!',
                permissao: permissoes
            })

            console.log(permissoes)
        } catch (error) {
            console.error(error)

            res.status(500).json({
                erro: 'Erro ao listar permissões'
            })
        }
    }
}

export default CargoController;
