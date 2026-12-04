'use strict'

const config = require('../../config')
const vipSistema = require('../../sistema/vip')

async function infovip(sock, mensagem, args = []) {
  const jid = mensagem.key.remoteJid

  const textoOriginal =
    mensagem.message?.conversation ||
    mensagem.message?.extendedTextMessage?.text ||
    ''

  const prefixo = config.PREFIXO

  const partes = textoOriginal
    ? textoOriginal.slice(prefixo.length).trim().split(/\s+/).slice(1)
    : args

  const contexto =
    mensagem.message?.extendedTextMessage?.contextInfo ||
    mensagem.message?.imageMessage?.contextInfo ||
    mensagem.message?.videoMessage?.contextInfo

  let alvo = contexto?.mentionedJid?.[0] || contexto?.participant

  if (!alvo && partes.length) {
    const numero = partes[0].replace(/\D/g, '')

    if (numero.length >= 10 && numero.length <= 15) {
      alvo = `${numero}@s.whatsapp.net`
    }
  }

  if (!alvo) {
    return sock.sendMessage(jid, {
      text:
        `❌ *Informe quem deseja consultar.*\n\n` +
        `Exemplos:\n` +
        `${prefixo}infovip @pessoa\n` +
        `Responda à mensagem com: ${prefixo}infovip\n` +
        `${prefixo}infovip 5511999999999`
    }, { quoted: mensagem })
  }

  try {
    const usuario = await vipSistema.resolverJid(sock, alvo)

    if (!usuario) {
      throw new Error('Não foi possível identificar esse usuário.')
    }

    const registro = await vipSistema.consultarVip(sock, usuario)

    if (!registro) {
      return sock.sendMessage(jid, {
        text: '⚠️ Esse usuário não possui um VIP ativo.'
      }, { quoted: mensagem })
    }

    const permanente = registro.tipo === 'permanente'

    const texto =
      `╭━━━〔 💎 INFORMAÇÕES VIP 〕━━━╮\n` +
      `┃\n` +
      `┃ 👤 Número: ${usuario.split('@')[0]}\n` +
      `┃ 🏷️ Plano: ${permanente ? 'VIP PERMANENTE' : 'VIP TEMPORÁRIO'}\n` +
      `┃ 📅 Cadastrado: ${vipSistema.formatarData(registro.criadoEm)}\n` +
      `┃ ⏳ Validade: ${permanente ? 'Sem vencimento' : vipSistema.formatarData(registro.expiraEm)}\n` +
      `┃\n` +
      `╰━━━━━━━━━━━━━━━━━━━━╯\n\n` +
      `🌸 ${config.NOME_DO_BOT}`

    await sock.sendMessage(jid, {
      text: texto
    }, { quoted: mensagem })

  } catch (erro) {
    console.error('[INFO VIP] Erro:', erro)

    await sock.sendMessage(jid, {
      text: '❌ Não foi possível consultar as informações VIP.'
    }, { quoted: mensagem })
  }
}

infovip.aliases = ['vipinfo', 'consultavip']
infovip.descricao = 'Consulta as informações de um membro VIP'
infovip.categoria = 'Dono'
infovip.permissao = 'dono'

module.exports = infovip
