'use strict'

const config = require('../config')

function menufig() {
    const p = config.PREFIXO

    return `╭━━━〔 🎨 FIGURINHAS 〕━━━╮
┃
┃  🌸 ${config.NOME_DO_BOT}
┃  ✨ CENTRAL DE FIGURINHAS
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🖼️ CRIAÇÃO DE FIGURINHAS
┃
┃  🌷 ${p}sticker
┃
┃  └ Transforme uma imagem ou vídeo
┃     em figurinha.
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🎞️ CONVERSÃO DE MÍDIA
┃
┃  🎬 ${p}togif
┃
┃  └ Converta uma figurinha animada
┃     em GIF.
┃
┃  🖼️ ${p}toimg
┃
┃  └ Converta uma figurinha em imagem.
┃
╰━━━━━━━━━━━━━━━━━━━━╯

🌸 ${config.NOME_DO_BOT}
👑 Powered by: ${config.NOME_DO_DONO}`
}

module.exports = menufig
