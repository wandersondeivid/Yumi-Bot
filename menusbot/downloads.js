'use strict'

const config = require('../config')

function downloads() {
    const p = config.PREFIXO

    return `╭━━━〔 🎧 DOWNLOADS 〕━━━╮
┃
┃  🌸 ${config.NOME_DO_BOT}
┃  ✨ ÁREA DE ÁUDIO E MÍDIA
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🎵 PESQUISAR E REPRODUZIR
┃
┃  🎧 ${p}play (nome da música)
┃
┃  └ Pesquise uma música pelo nome
┃     e receba o resultado disponível.
┃
╰━━━━━━━━━━━━━━━━━━━━╯

🌸 ${config.NOME_DO_BOT}
👑 Powered by: ${config.NOME_DO_DONO}`
}

module.exports = downloads
