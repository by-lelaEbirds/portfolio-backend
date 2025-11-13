require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Airtable = require('airtable');

// --- Configuração ---
const app = express();
app.use(cors());
app.use(express.json());

// --- Configuração do Airtable ---
// O Render vai pegar as chaves das "Environment Variables"
const base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY })
  .base(process.env.AIRTABLE_BASE_ID);
const table = base(process.env.AIRTABLE_TABLE_NAME);

// --- Rotas da API ---

/**
 * Rota 1: Login (Registro)
 */
app.post('/login', async (req, res) => {
  try {
    const { nome, senha } = req.body;

    if (!nome || !senha) {
      return res.status(400).json({ error: 'Nome e senha são obrigatórios.' });
    }

    const createdRecord = await table.create([
      {
        fields: {
          Nome: nome,
          Senha: senha, 
        },
      },
    ]);

    console.log('Novo visitante registrado:', createdRecord[0].fields);
    res.status(201).json({ id: createdRecord[0].id, nome: createdRecord[0].fields.Nome });

  } catch (err) {
    console.error('Erro ao registrar:', err);
    res.status(500).json({ error: 'Falha ao registrar visitante.' });
  }
});

/**
 * Rota 2: Pegar a lista de visitantes
 */
app.get('/visitantes', async (req, res) => {
  try {
    const records = await table.select({
      fields: ["Nome"], 
      sort: [{ field: "Created", direction: "desc" }]
    }).all();

    const nomes = records.map(record => record.fields.Nome);
    res.status(200).json(nomes);

  } catch (err) {
    console.error('Erro ao buscar visitantes:', err);
    res.status(500).json({ error: 'Falha ao buscar visitantes.' });
  }
});


// --- Inicialização do Servidor ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor backend rodando na porta ${PORT}`);
});
