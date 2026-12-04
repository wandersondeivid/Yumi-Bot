'use strict'

const config = require('../../config')
const vipSistema = require('../../sistema/vip')

async function listavip(sock, mensagem) {
  const jid = mensagem.key.remoteJid

  try {
    const lista = vipSistema.listarVips()

    if (!lista.length) {
      return sock.sendMessage(jid, {
        text: '💎 *LISTA DE MEMBROS VIP*\n\nNenhum membro VIP cadastrado no momento.'
      }, { quoted: mensagem })
    }

    const linhas = lista.map((vip, indice) => {
      const numero = vip.jid.split('@')[0]

      const plano = vip.tipo === 'permanente'
        ? '♾️ Permanente'
        : '⏳ Temporário'

      const validade = vip.tipo === 'permanente'
        ? 'Sem vencimento'
        : vipSistema.formatarData(vip.expiraEm)

      return (
        `╭━━〔 💎 VIP ${indice + 1} 〕\n` +
        `┃ 👤 Número: ${numero}\n` +
        `┃ 🏷️ Plano: ${plano}\n` +
        `┃ 📅 Cadastro: ${vipSistema.formatarData(vip.criadoEm)}\n` +
        `┃ ⏰ Validade: ${validade}\n` +
        `╰━━━━━━━━━━━━━━`
      )
    })

    const texto =
      `╭━━━〔 💎 LISTA VIP 〕━━━╮\n` +
      `┃ 🌸 ${config.NOME_DO_BOT}\n` +
      `┃ 👑 Área administrativa\n` +
      `╰━━━━━━━━━━━━━━━━━━━━╯\n\n` +
      `${linhas.join('\n\n')}\n\n` +
      `📊 Total de VIPs ativos: ${lista.length}`

    await sock.sendMessage(jid, {
      text: texto
    }, { quoted: mensagem })

  } catch (erro) {
    console.error('[LISTA VIP] Erro:', erro)

    await sock.sendMessage(jid, {
      text: '❌ Não foi possível consultar a lista VIP.'
    }, { quoted: mensagem })
  }
}

listavip.aliases = ['vips', 'viplist']
listavip.descricao = 'Lista todos os membros VIP ativos'
listavip.categoria = 'Dono'
listavip.permissao = 'dono'

module.exports = listavip
