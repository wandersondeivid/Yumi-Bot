'use strict'

const config = require('../config')

function menubasico() {
    const p = config.PREFIXO

    return `╭━━━〔 🌸 ${config.NOME_DO_BOT} 〕━━━╮
┃
┃       ✨ SEJA BEM-VINDO(A)!
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🤖 INFORMAÇÕES DO BOT
┃
┃  ✦ Nome: ${config.NOME_DO_BOT}
┃  ✦ Dono: ${config.NOME_DO_DONO}
┃  ✦ Versão: ${config.VERSAO}
┃  ✦ Prefixo: ${p}
┃  ✦ Data: ${config.DATA}
┃  ✦ Hora: ${config.HORA}
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🌷 FRASES E MENSAGENS
┃
┃  🌸 ${p}ansiedade
┃  🌸 ${p}cantadas
┃  🌸 ${p}deboche
┃  🌸 ${p}frasebonita
┃  🌸 ${p}frasecriativas
┃  🌸 ${p}frasedeamor
┃  🌸 ${p}indiretas
┃  🌸 ${p}motivacional
┃  🌸 ${p}raiva
┃  🌸 ${p}recados
┃  🌸 ${p}safadeza
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  💬 OUTROS COMANDOS
┃
┃  ✦ ${p}perfil
┃  ✦ ${p}sobre
┃  ✦ ${p}teste
┃  ✦ ${p}totalcmds
┃  
┃
╰━━━━━━━━━━━━━━━━━━━━╯

🌸 ${config.NOME_DO_BOT}
👑 Powered by: ${config.NOME_DO_DONO}`
}

module.exports = menubasico
