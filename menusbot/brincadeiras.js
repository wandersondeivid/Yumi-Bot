'use strict'

const config = require('../config')

function brincadeiras() {
    const p = config.PREFIXO

    return `╭━━━〔 🎮 BRINCADEIRAS 〕━━━╮
┃
┃  🌸 ${config.NOME_DO_BOT}
┃  ✨ DIVERSÃO SEM LIMITES
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  😂 MOMENTO DE HUMOR
┃
┃  🌷 ${p}piadas
┃
┃  └ Receba uma piada para
┃     alegrar o seu dia!
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🎲 JOGO DE SORTE
┃
┃  🎯 ${p}dado
┃
┃  └ Role um dado e descubra
┃     qual número vai sair!
┃
╰━━━━━━━━━━━━━━━━━━━━╯

🌸 ${config.NOME_DO_BOT}
👑 Powered by: ${config.NOME_DO_DONO}`
}

module.exports = brincadeiras
