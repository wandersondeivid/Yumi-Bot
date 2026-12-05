'use strict'

const config = require('../config')

function menudono() {
    const p = config.PREFIXO

    return `╭━━━〔 👑 MENU DO DONO 〕━━━╮
┃
┃  🌸 ${config.NOME_DO_BOT}
┃  💎 PAINEL EXCLUSIVO DO PROPRIETÁRIO
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🤖 CONTROLE DO BOT
┃
┃  ✦ ${p}ativar
┃  ✦ ${p}desativar
┃  ✦ ${p}desligar
┃  ✦ ${p}reiniciar
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  👑 GERENCIAMENTO DE DONOS
┃
┃  ✦ ${p}adddono
┃  ✦ ${p}tirardono
┃  ✦ ${p}listdonos
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  💎 GERENCIAMENTO VIP
┃
┃  ✦ ${p}addvip
┃  ✦ ${p}delvip
┃  ✦ ${p}infovip
┃  ✦ ${p}listavip
┃  ✦ ${p}renovarvip
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  ⚙️ CONFIGURAÇÕES
┃
┃  ✦ ${p}setnome
┃  ✦ ${p}setprefix
┃  ✦ ${p}prefixos
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  📊 SISTEMA E GRUPOS
┃
┃  ✦ ${p}broadcast
┃  ✦ ${p}painelgrupos
┃  ✦ ${p}take
┃  ✦ ${p}rgtake
┃
╰━━━━━━━━━━━━━━━━━━━━╯

🌸 ${config.NOME_DO_BOT}
👑 Powered by: ${config.NOME_DO_DONO}`
}

module.exports = menudono
