'use strict'

const config = require('../../config')
const vipSistema = require('../../sistema/vip')

async function delvip(sock, mensagem, args = []) {
  const jid = mensagem.key.remoteJid

  const textoOriginal =
    mensagem.message?.conversation ||
    mensagem.message?.extendedTextMessage?.text ||
    ''

  const prefixo = config.PREFIXO

  let partes = textoOriginal
    ? textoOriginal.slice(prefixo.length).trim().split(/\s+/).slice(1)
    : args

  const contexto =
    mensagem.message?.extendedTextMessage?.contextInfo ||
    mensagem.message?.imageMessage?.contextInfo ||
    mensagem.message?.videoMessage?.contextInfo

  let alvo = null

  // Pessoa mencionada
  if (contexto?.mentionedJid?.length) {
    alvo = contexto.mentionedJid[0]
  }

  // Pessoa cuja mensagem foi respondida
  if (!alvo && contexto?.participant) {
    alvo = contexto.participant
  }

  // Número informado no comando
  if (!alvo && partes.length) {
    const numero = partes[0].replace(/\D/g, '')

    if (numero.length >= 10 && numero.length <= 15) {
      alvo = `${numero}@s.whatsapp.net`
    }
  }

  if (!alvo) {
    return sock.sendMessage(jid, {
      text:
        `❌ *Informe quem deseja remover do VIP.*\n\n` +
        `💎 Exemplos:\n` +
        `${prefixo}delvip @pessoa\n` +
        `Responda à mensagem com: ${prefixo}delvip\n` +
        `${prefixo}delvip 5511999999999`
    }, { quoted: mensagem })
  }

  try {
    const usuario = await vipSistema.resolverJid(sock, alvo)

    if (!usuario) {
      throw new Error('Não foi possível identificar esse usuário.')
    }

    const removido = await vipSistema.removerVip(sock, usuario)

    if (!removido) {
      return sock.sendMessage(jid, {
        text: '⚠️ Esse usuário não possui um cadastro VIP ativo.'
      }, { quoted: mensagem })
    }

    await sock.sendMessage(jid, {
      text:
        `✅ *VIP REMOVIDO COM SUCESSO!*\n\n` +
        `👤 Usuário: @${usuario.split('@')[0]}\n` +
        `💎 O acesso VIP foi encerrado.`,
      mentions: [usuario]
    }, { quoted: mensagem })

  } catch (erro) {
    console.error('[DEL VIP] Erro:', erro)

    await sock.sendMessage(jid, {
      text: `❌ Não foi possível remover o VIP.\n\nMotivo: ${erro.message}`
    }, { quoted: mensagem })
  }
}

delvip.aliases = ['removervip', 'tirarvip']
delvip.descricao = 'Remove um membro do sistema VIP'
delvip.categoria = 'Dono'
delvip.permissao = 'dono'

module.exports = delvip
