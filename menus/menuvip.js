'use strict'

const menu = require('../menusbot/menuvip')
const midias = require('../variaveis/midias')
const enviarMenu = require('../sistema/enviarMenu')
const vipSistema = require('../sistema/vip')

async function menuvip(sock, mensagem) {
  const jid = mensagem.key.remoteJid

  try {
    const autorizado = await vipSistema.ehVip(sock, mensagem)

    if (!autorizado) {
      return sock.sendMessage(jid, {
        text: '💎 Este menu é exclusivo para membros VIP da YUMI BOT.'
      }, { quoted: mensagem })
    }

    const usuario = await vipSistema.obterUsuario(sock, mensagem)
    const dadosVip = usuario
      ? await vipSistema.consultarVip(sock, usuario)
      : null

    const validade = dadosVip
      ? dadosVip.tipo === 'permanente'
        ? 'Permanente'
        : vipSistema.formatarData(dadosVip.expiraEm)
      : 'Acesso de proprietário'

    const texto = menu(mensagem, {
      tipo: dadosVip?.tipo || 'dono',
      validade
    })

    const mentions = mensagem.key.participant
      ? [mensagem.key.participant]
      : []

    await sock.sendMessage(jid, {
      react: {
        text: '💎',
        key: mensagem.key
      }
    })

    await enviarMenu(
      sock,
      mensagem,
      texto,
      midias.IMAGEM_MENU,
      { mentions }
    )

  } catch (erro) {
    console.error('[MENU VIP] Erro:', erro)

    await sock.sendMessage(jid, {
      text: '❌ Não foi possível abrir o menu VIP.'
    }, { quoted: mensagem })
  }
}

menuvip.aliases = ['menupremium']
menuvip.descricao = 'Exibe o menu exclusivo dos membros VIP'
menuvip.categoria = 'Menus'
menuvip.permissao = 'todos'

module.exports = menuvip
