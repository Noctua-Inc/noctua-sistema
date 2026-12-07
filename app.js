import express from 'express';
import routesUsers from './src/routes/users.js';
import routesLocalizacao from './src/routes/localizacao.js';
import routesComponente from './src/routes/componente.js';
import routesMainframe from './src/routes/mainframe.js';
import routesParametro from './src/routes/parametro.js';
import routesAuth from './src/routes/authRoutes.js';
import routesCargo from './src/routes/cargo.js';
import routesGold from './src/routes/gold.js';
import routesProcessos from './src/routes/processoRoutes.js';
import routesCorrelacao from './src/routes/correlacaoRoutes.js';
import routesBilling from './src/routes/billing.js';
import routesAlerta from './src/routes/alerta.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const port = 3000;
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));

app.use('/api', routesUsers);
app.use('/api/localizacao', routesLocalizacao);
app.use('/api/componente', routesComponente);
app.use('/api/mainframe', routesMainframe);
app.use('/api/parametro', routesParametro);
app.use('/api/autenticacao', routesAuth);
app.use('/api/cargo', routesCargo);
app.use('/api/gold', routesGold);
app.use('/api/processos', routesProcessos);
app.use('/api/correlacao', routesCorrelacao);
app.use('/api/billing', routesBilling);
app.use('/api/alerta', routesAlerta);

app.get('/api/alertas/resumo', (_req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'dados', 'alertas-exemplo.json'));
});

app.get('/api/config/relatorio', (_req, res) => {
    const url = process.env.URL_LAMBDA_RELATORIO?.trim();
    if (!url) {
        return res.status(503).json({ erro: 'A URL da Lambda de relatórios ainda não foi configurada.' });
    }
    return res.json({ url });
});

app.listen(port, () => {
    console.log(`

        ##   ##    #######    #######   ########   ##   ##     ######
        ###  ##   ##     ##  ##            ##      ##   ##    ##    ##
        #### ##   ##     ##  ##            ##      ##   ##    ##    ##
        ## ####   ##     ##  ##            ##      ##   ##    ########
        ##  ###   ##     ##  ##            ##      ##   ##    ##    ##
        ##   ##   ##     ##  ##            ##      ##   ##    ##    ##
        ##   ##    #######    #######      ##       #####     ##    ##

        
        Servidor rodando em http://localhost:${port}
        `);
});
