import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import axios from 'axios'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

const GOOGLE_SCRIPT_URL =
  process.env.GOOGLE_SCRIPT_URL

app.get('/', (req, res) => {
  res.send('API LuizBank funcionando')
})

app.post('/criar-conta', async (req, res) => {

  try {

    const response = await axios.post(
      GOOGLE_SCRIPT_URL!,
      req.body
    )

    res.json(response.data)

  } catch (erro: any) {

    res.status(500).json({
      erro: erro.message
    })

  }

})

const PORT = 3000

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`)
})
