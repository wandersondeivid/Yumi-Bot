'use strict'

const config = require('../config')

function menuadm() {
    const p = config.PREFIXO

    return `╭━━━〔 🛡️ ADMINISTRAÇÃO 〕━━━╮
┃
┃  🌸 ${config.NOME_DO_BOT}
┃  ⚙️ CENTRAL DE CONTROLE DO GRUPO
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  👥 GERENCIAMENTO DE MEMBROS
┃
┃  ⚔️ ${p}ban
┃  📢 ${p}marcar
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  ⚙️ CONTROLE DO GRUPO
┃
┃  🔒 ${p}fechargp
┃  🔓 ${p}abrirgp
┃  🔗 ${p}linkgp
┃  💌 ${p}bv
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  🛡️ PROTEÇÃO
┃
┃  🚫 ${p}antilink
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  📜 REGRAS DO GRUPO
┃
┃  📖 ${p}regras
┃
╰━━━━━━━━━━━━━━━━━━━━╯

🌸 ${config.NOME_DO_BOT}
👑 Powered by: ${config.NOME_DO_DONO}`
}

module.exports = menuadm
