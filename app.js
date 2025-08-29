import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import methodOverride from 'method-override'
import cookieParser from 'cookie-parser'
import 'dotenv/config'; 


import { connectDB } from './db/mongooseDBConnection.js'
import route from './routes.js'; 

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
connectDB()

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(methodOverride('_method'))
app.use(cookieParser())
app.use(express.static(path.join(__dirname, 'public')))

// Variáveis globais para mensagens e autenticação
app.use((req, res, next) => {
  res.locals.erro = null
  res.locals.sucess = null
  res.locals.isAuthenticated = false
  res.locals.mode = 'create'
  next()
})

app.use(route)

app.use((req, res) => {
  res.locals.erro = 'Página não encontrada.';
  res.redirect('/');
});


export default app
