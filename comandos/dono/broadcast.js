'use strict'

const config = require('../../config')

const esperar = ms =>
  new Promise(resolve => setTimeout(resolve, ms))

async function broadcast(sock, mensagem, args = []) {
  const jid = mensagem.key.remoteJid

  const textoOriginal =
    mensagem.message?.conversation ||
    mensagem.message?.extendedTextMessage?.text ||
    ''

  const prefixo = config.PREFIXO

  const texto = textoOriginal
    .slice(prefixo.length)
    .trim()
    .split(/\s+/)
    .slice(1)
    .join(' ')
    .trim() || args.join(' ').trim()

  if (!texto) {
    return sock.sendMessage(jid, {
      text: `❌ Informe a mensagem que deseja divulgar.\n\nExemplo: ${prefixo}broadcast Olá, pessoal!`
    }, { quoted: mensagem })
  }

  try {
    const grupos = await sock.groupFetchAllParticipating()
    const lista = Object.keys(grupos)

    if (!lista.length) {
      return sock.sendMessage(jid, {
        text: '❌ A YUMI não encontrou nenhum grupo.'
      }, { quoted: mensagem })
    }

    await sock.sendMessage(jid, {
      text: `📢 *INICIANDO BROADCAST!*\n\n🌸 Grupos encontrados: ${lista.length}\n⏳ Aguarde o envio terminar.`
    }, { quoted: mensagem })

    let enviados = 0
    let falhas = 0

    for (const grupo of lista) {
      try {
        await sock.sendMessage(grupo, {
          text: `📢 *COMUNICADO DA ${config.NOME_DO_BOT}*\n\n${texto}\n\n🌸 ${config.NOME_DO_BOT}`
        })

        enviados++
      } catch (erro) {
        falhas++
        console.error(`[BROADCAST] Falha em ${grupo}:`, erro.message)
      }

      await esperar(1500)
    }

    await sock.sendMessage(jid, {
      text:
        `✅ *BROADCAST FINALIZADO!*\n\n` +
        `📨 Enviados: ${enviados}\n` +
        `❌ Falhas: ${falhas}\n` +
        `📊 Total de grupos: ${lista.length}`
    }, { quoted: mensagem })

  } catch (erro) {
    console.error('[BROADCAST] Erro:', erro)

    await sock.sendMessage(jid, {
      text: '❌ Não foi possível realizar o broadcast.'
    }, { quoted: mensagem })
  }
}

broadcast.aliases = ['bc', 'divulgar']
broadcast.descricao = 'Envia uma mensagem para todos os grupos'
broadcast.categoria = 'Dono'
broadcast.permissao = 'dono'

module.exports = broadcast
