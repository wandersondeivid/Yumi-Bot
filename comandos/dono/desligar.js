'use strict'

async function desligar(sock, mensagem) {
  const jid = mensagem.key.remoteJid

  try {
    await sock.sendMessage(jid, {
      text: '🌙 *YUMI BOT ESTÁ SENDO DESLIGADA!*\n\n💤 Até logo! Para iniciar novamente, utilize o comando `npm start` no Termux.'
    }, { quoted: mensagem })

    setTimeout(() => {
      process.exit(0)
    }, 1500)

  } catch (erro) {
    console.error('[DESLIGAR] Erro:', erro)
    process.exit(0)
  }
}

desligar.aliases = ['shutdown', 'desativarbot']
desligar.descricao = 'Desliga completamente a YUMI BOT'
desligar.categoria = 'Dono'
desligar.permissao = 'dono'

module.exports = desligar
