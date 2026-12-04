'use strict'

const config = require('../../config')
const vipSistema = require('../../sistema/vip')

async function addvip(sock, mensagem, args = []) {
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

  // 1. Pessoa mencionada
  if (contexto?.mentionedJid?.length) {
    alvo = contexto.mentionedJid[0]

    partes = partes.filter(parte => !parte.startsWith('@'))
  }

  // 2. Pessoa cuja mensagem foi respondida
  if (!alvo && contexto?.participant) {
    alvo = contexto.participant
  }

  if (
    !alvo &&
    contexto &&
    !jid.endsWith('@g.us')
  ) {
    alvo = jid
  }

  // 3. Número informado no comando
  if (!alvo && partes.length) {
    const numero = partes[0].replace(/\D/g, '')

    if (numero.length >= 10 && numero.length <= 15) {
      alvo = `${numero}@s.whatsapp.net`
      partes.shift()
    }
  }

  if (!alvo) {
    return sock.sendMessage(jid, {
      text:
        `❌ *Informe quem receberá o VIP.*\n\n` +
        `💎 Exemplos:\n` +
        `${prefixo}addvip @pessoa 30\n` +
        `Responda à mensagem com: ${prefixo}addvip 30\n` +
        `${prefixo}addvip 5511999999999 30\n\n` +
        `Para VIP permanente, use a palavra *permanente*.`
    }, { quoted: mensagem })
  }

  const duracao = partes[0]?.toLowerCase()

  if (!duracao) {
    return sock.sendMessage(jid, {
      text:
        `❌ *Informe a duração do VIP.*\n\n` +
        `Exemplo temporário: ${prefixo}addvip @pessoa 30\n` +
        `Exemplo permanente: ${prefixo}addvip @pessoa permanente`
    }, { quoted: mensagem })
  }

  const permanente = ['permanente', 'permanent'].includes(duracao)
  const dias = permanente ? null : Number(duracao)

  if (
    !permanente &&
    (!Number.isInteger(dias) || dias < 1 || dias > 3650)
  ) {
    return sock.sendMessage(jid, {
      text: '❌ A duração deve ser de 1 a 3650 dias ou a palavra permanente.'
    }, { quoted: mensagem })
  }

  try {
    const usuario = await vipSistema.resolverJid(sock, alvo)

    if (!usuario) {
      throw new Error('Não foi possível identificar esse usuário.')
    }

    const registro = await vipSistema.adicionarVip(
      sock,
      usuario,
      dias
    )

    const validade = registro.tipo === 'permanente'
      ? '♾️ Sem vencimento'
      : `📅 ${vipSistema.formatarData(registro.expiraEm)}`

    await sock.sendMessage(jid, {
      text:
        `💎 *VIP CADASTRADO COM SUCESSO!*\n\n` +
        `👤 Usuário: @${usuario.split('@')[0]}\n` +
        `🏷️ Plano: ${permanente ? 'VIP PERMANENTE' : 'VIP TEMPORÁRIO'}\n` +
        `⏳ Duração: ${permanente ? 'Sem limite' : `${dias} dia(s)`}\n` +
        `${validade}\n\n` +
        `🌸 O acesso ao menu VIP está liberado!`,
      mentions: [usuario]
    }, { quoted: mensagem })

  } catch (erro) {
    console.error('[ADD VIP] Erro:', erro)

    await sock.sendMessage(jid, {
      text: `❌ Não foi possível cadastrar o VIP.\n\nMotivo: ${erro.message}`
    }, { quoted: mensagem })
  }
}

addvip.aliases = ['darvip', 'vipadd']
addvip.descricao = 'Cadastra um membro no sistema VIP'
addvip.categoria = 'Dono'
addvip.permissao = 'dono'

module.exports = addvip
