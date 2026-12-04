'use strict'

const fs = require('fs')
const path = require('path')
const { ehDono } = require('./donos')

const CAMINHO = path.join(__dirname, '../banco-de-dados/vip.json')

function carregar() {
  try {
    if (!fs.existsSync(CAMINHO)) {
      fs.writeFileSync(CAMINHO, '{}')
    }

    return JSON.parse(fs.readFileSync(CAMINHO, 'utf8'))
  } catch (erro) {
    console.error('[VIP] Erro ao carregar banco:', erro)
    return {}
  }
}

function salvar(dados) {
  const temporario = `${CAMINHO}.tmp`
  fs.writeFileSync(temporario, JSON.stringify(dados, null, 2))
  fs.renameSync(temporario, CAMINHO)
}

function normalizarJid(jid) {
  if (!jid || typeof jid !== 'string') return null

  return jid
    .replace(/:\d+@/, '@')
    .trim()
    .toLowerCase()
}

async function resolverJid(sock, jid) {
  const normalizado = normalizarJid(jid)
  if (!normalizado) return null

  if (normalizado.endsWith('@lid')) {
    try {
      const numero = await sock.signalRepository?.lidMapping?.getPNForLID(normalizado)
      if (numero) return normalizarJid(numero)
    } catch (erro) {
      console.error('[VIP] Erro ao resolver LID:', erro.message)
    }
  }

  return normalizado
}

async function obterUsuario(sock, mensagem) {
  const chave = mensagem?.key || {}

  const identificadores = [
    chave.participant,
    chave.participantAlt,
    chave.remoteJidAlt,
    chave.remoteJid
  ].filter(Boolean)

  for (const jid of identificadores) {
    const resolvido = await resolverJid(sock, jid)
    if (resolvido) return resolvido
  }

  return null
}

async function obterAlvo(sock, mensagem, args = []) {
  const contexto =
    mensagem.message?.extendedTextMessage?.contextInfo ||
    mensagem.message?.imageMessage?.contextInfo ||
    mensagem.message?.videoMessage?.contextInfo

  const mencionado = contexto?.mentionedJid?.[0]

  if (mencionado) return resolverJid(sock, mencionado)

  if (contexto?.participant) {
    return resolverJid(sock, contexto.participant)
  }

  const numero = args.join('').replace(/\D/g, '')

  if (numero.length >= 10) {
    return `${numero}@s.whatsapp.net`
  }

  return null
}

function limparExpirados(dados) {
  const agora = Date.now()
  let alterado = false

  for (const [jid, registro] of Object.entries(dados)) {
    if (
      registro?.tipo === 'temporario' &&
      registro.expiraEm &&
      registro.expiraEm <= agora
    ) {
      delete dados[jid]
      alterado = true
    }
  }

  if (alterado) salvar(dados)

  return dados
}

async function adicionarVip(sock, jid, dias = null) {
  const usuario = await resolverJid(sock, jid)
  if (!usuario) throw new Error('Usuário inválido.')

  const dados = limparExpirados(carregar())
  const agora = Date.now()

  if (dias === null || dias === 'permanente') {
    dados[usuario] = {
      tipo: 'permanente',
      criadoEm: agora,
      expiraEm: null
    }
  } else {
    const quantidade = Number(dias)

    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 3650) {
      throw new Error('A duração deve ser de 1 a 3650 dias.')
    }

    dados[usuario] = {
      tipo: 'temporario',
      criadoEm: agora,
      expiraEm: agora + quantidade * 24 * 60 * 60 * 1000
    }
  }

  salvar(dados)
  return dados[usuario]
}

async function removerVip(sock, jid) {
  const usuario = await resolverJid(sock, jid)
  if (!usuario) return false

  const dados = limparExpirados(carregar())

  if (!dados[usuario]) return false

  delete dados[usuario]
  salvar(dados)

  return true
}

async function consultarVip(sock, jid) {
  const usuario = await resolverJid(sock, jid)
  if (!usuario) return null

  const dados = limparExpirados(carregar())
  return dados[usuario] || null
}

async function renovarVip(sock, jid, dias) {
  const usuario = await resolverJid(sock, jid)
  const quantidade = Number(dias)

  if (!usuario) throw new Error('Usuário inválido.')

  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 3650) {
    throw new Error('A duração deve ser de 1 a 3650 dias.')
  }

  const dados = limparExpirados(carregar())
  const atual = dados[usuario]
  const agora = Date.now()

  const inicio = atual?.tipo === 'temporario' && atual.expiraEm > agora
    ? atual.expiraEm
    : agora

  dados[usuario] = {
    tipo: 'temporario',
    criadoEm: atual?.criadoEm || agora,
    expiraEm: inicio + quantidade * 24 * 60 * 60 * 1000
  }

  salvar(dados)
  return dados[usuario]
}

function listarVips() {
  return Object.entries(limparExpirados(carregar()))
    .map(([jid, registro]) => ({ jid, ...registro }))
}

async function ehVip(sock, mensagem) {
  const identificadores = [
    mensagem?.key?.participant,
    mensagem?.key?.participantAlt,
    mensagem?.key?.remoteJidAlt,
    mensagem?.key?.remoteJid
  ].filter(Boolean)

  if (await ehDono(sock, identificadores)) return true

  const usuario = await obterUsuario(sock, mensagem)
  if (!usuario) return false

  return Boolean(await consultarVip(sock, usuario))
}

function formatarData(timestamp) {
  if (!timestamp) return 'Sem vencimento'

  return new Date(timestamp).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short'
  })
}

module.exports = {
  carregar,
  salvar,
  normalizarJid,
  resolverJid,
  obterUsuario,
  obterAlvo,
  adicionarVip,
  removerVip,
  consultarVip,
  renovarVip,
  listarVips,
  ehVip,
  formatarData
}
