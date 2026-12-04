'use strict'

async function reiniciar(sock, mensagem) {
  const jid = mensagem.key.remoteJid

  try {
    await sock.sendMessage(jid, {
      text: '🔄 *YUMI BOT ESTÁ REINICIANDO!*\n\n🌸 Aguarde alguns instantes para a reconexão.'
    }, { quoted: mensagem })

    setTimeout(() => {
      process.exit(75)
    }, 1500)

  } catch (erro) {
    console.error('[REINICIAR] Erro:', erro)
  }
}

reiniciar.aliases = ['restart', 'reinicia']
reiniciar.descricao = 'Reinicia a YUMI BOT'
reiniciar.categoria = 'Dono'
reiniciar.permissao = 'dono'

module.exports = reiniciar
