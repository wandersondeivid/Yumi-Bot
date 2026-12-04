'use strict'

const config = require('../../config')
const vipSistema = require('../../sistema/vip')

async function renovarvip(sock, mensagem, args = []) {
  const jid = mensagem.key.remoteJid

  const textoOriginal =
    mensagem.message?.conversation ||
    mensagem.message?.extendedTextMessage?.text ||
    ''

  const prefixo = config.PREFIXO

  let partes = textoOriginal
    ? textoOriginal.slice(prefixo.length).trim().split(/\s+/).slice(1)
    : [...args]

  const contexto =
    mensagem.message?.extendedTextMessage?.contextInfo ||
    mensagem.message?.imageMessage?.contextInfo ||
    mensagem.message?.videoMessage?.contextInfo

  let alvo = contexto?.mentionedJid?.[0] || contexto?.participant

  // Identifica o usuário pelo número
  if (!alvo && partes.length) {
    const numero = partes[0].replace(/\D/g, '')

    if (numero.length >= 10 && numero.length <= 15) {
      alvo = `${numero}@s.whatsapp.net`
      partes.shift()
    }
  }

  // Remove a menção dos argumentos
  partes = partes.filter(parte => !parte.startsWith('@'))

  if (!alvo) {
    return sock.sendMessage(jid, {
      text:
        `❌ *Informe quem deseja renovar.*\n\n` +
        `💎 Exemplos:\n` +
        `${prefixo}renovarvip @pessoa 30\n` +
        `Responda à mensagem com: ${prefixo}renovarvip 30\n` +
        `${prefixo}renovarvip 5511999999999 30\n\n` +
        `Para tornar permanente, use: permanente`
    }, { quoted: mensagem })
  }

  const duracao = partes[0]?.toLowerCase()

  if (!duracao) {
    return sock.sendMessage(jid, {
      text: '❌ Informe a quantidade de dias ou a palavra permanente.'
    }, { quoted: mensagem })
  }

  const permanente = ['permanente', 'permanent'].includes(duracao)
  const dias = permanente ? null : Number(duracao)

  if (
    !permanente &&
    (!Number.isInteger(dias) || dias < 1 || dias > 3650)
  ) {
    return sock.sendMessage(jid, {
      text: '❌ Informe de 1 a 3650 dias ou a palavra permanente.'
    }, { quoted: mensagem })
  }

  try {
    const usuario = await vipSistema.resolverJid(sock, alvo)

    if (!usuario) {
      throw new Error('Não foi possível identificar esse usuário.')
    }

    const atual = await vipSistema.consultarVip(sock, usuario)

    if (!atual) {
      return sock.sendMessage(jid, {
        text: '⚠️ Esse usuário não possui um VIP ativo. Utilize ?addvip para cadastrá-lo.'
      }, { quoted: mensagem })
    }

    let registro

    if (permanente) {
      registro = await vipSistema.adicionarVip(sock, usuario, 'permanente')
    } else {
      registro = await vipSistema.renovarVip(sock, usuario, dias)
    }

    const validade = registro.tipo === 'permanente'
      ? '♾️ Sem vencimento'
      : `📅 ${vipSistema.formatarData(registro.expiraEm)}`

    await sock.sendMessage(jid, {
      text:
        `💎 *VIP RENOVADO COM SUCESSO!*\n\n` +
        `👤 Usuário: @${usuario.split('@')[0]}\n` +
        `🏷️ Plano: ${permanente ? 'VIP PERMANENTE' : 'VIP TEMPORÁRIO'}\n` +
        `⏳ Renovação: ${permanente ? 'Sem vencimento' : `${dias} dia(s)`}\n` +
        `${validade}\n\n` +
        `🌸 O acesso VIP continua liberado!`,
      mentions: [usuario]
    }, { quoted: mensagem })

  } catch (erro) {
    console.error('[RENOVAR VIP] Erro:', erro)

    await sock.sendMessage(jid, {
      text: `❌ Não foi possível renovar o VIP.\n\nMotivo: ${erro.message}`
    }, { quoted: mensagem })
  }
}

renovarvip.aliases = ['viprenovar', 'estender vip']
renovarvip.descricao = 'Renova ou torna permanente um cadastro VIP'
renovarvip.categoria = 'Dono'
renovarvip.permissao = 'dono'

module.exports = renovarvip
