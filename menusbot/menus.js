'use strict'

const config = require('../config')

function menus() {
    return `╭━━━〔 📚 CENTRAL DE MENUS 〕━━━╮
┃
┃  🌸 ${config.NOME_DO_BOT}
┃  ✨ ESCOLHA UMA CATEGORIA
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🌷 MENUS DISPONÍVEIS
┃
┃  💬 MENU BÁSICO
┃  └ Comandos gerais
┃
┃  🎧 MENU DE DOWNLOADS
┃  └ Áudio e mídia
┃
┃  🎨 MENU DE FIGURINHAS
┃  └ Criação e conversão
┃
┃  ⚔️ MENU DE JOGOS
┃  └ RPG e personagem
┃
┃  🎮 MENU DE BRINCADEIRAS
┃  └ Humor e diversão
┃
┃  🛡️ MENU ADMINISTRATIVO
┃  └ Gerenciamento do grupo
┃
┃  👑 MENU DO DONO
┃  └ Controle e configurações
┃
┃  💎 ÁREA VIP
┃  └ Informações do acesso VIP
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🌸 Navegue pelos menus
┃     usando a lista interativa.
┃
╰━━━━━━━━━━━━━━━━━━━━╯

🌸 ${config.NOME_DO_BOT}
👑 Powered by: ${config.NOME_DO_DONO}`
}

module.exports = menus
