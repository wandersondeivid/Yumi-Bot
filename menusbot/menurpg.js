'use strict'

const config = require('../config')

function menurpg() {
    const p = config.PREFIXO

    return `╭━━━〔 ⚔️ MUNDO RPG 〕━━━╮
┃
┃  🌸 ${config.NOME_DO_BOT}
┃  🏰 SUA JORNADA COMEÇA AQUI
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🧙 PERSONAGEM
┃
┃  ⚔️ ${p}criarpersonagem
┃
┃  └ Crie seu próprio personagem
┃     e comece sua aventura!
┃
╰━━━━━━━━━━━━━━━━━━━━╯

🌸 ${config.NOME_DO_BOT}
👑 Powered by: ${config.NOME_DO_DONO}`
}

module.exports = menurpg
