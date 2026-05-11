import express from 'express'
import axios from 'axios'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()

app.use(express.json())
app.use(cors())

// =====================================
// ROTA PRINCIPAL
// =====================================

app.get('/', (req, res) => {

  res.send('Banco B funcionando 🚀')

})

// =====================================
// CRIAR CONTA
// =====================================

app.post('/criar-conta', async (req, res) => {

  try {

    const response = await axios.post(
      process.env.GOOGLE_SCRIPT_URL,
      {
        acao: 'criarConta',
        ...req.body
      }
    )

    res.json(response.data)

  } catch (erro) {

    console.log(erro.message)

    res.status(500).json({
      erro: 'Erro ao criar conta'
    })

  }

})

// =====================================
// SERVIDOR
// =====================================

app.listen(4000, () => {

  console.log(
    'Servidor rodando na porta 4000'
  )

})







