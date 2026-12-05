'use strict'

const config = require('../config')

function menuVip(mensagem, dados = {}) {
    const nome = mensagem.pushName || 'Membro VIP'

    const modalidade =
        dados.tipo === 'permanente'
            ? 'VIP PERMANENTE'
            : dados.tipo === 'temporario'
                ? 'VIP TEMPORÁRIO'
                : 'ACESSO DO DONO'

    const validade = dados.validade || 'Sem vencimento'

    return `╭━━━〔 💎 ÁREA VIP 〕━━━╮
┃
┃  🌸 ${config.NOME_DO_BOT}
┃  ✨ EXPERIÊNCIA EXCLUSIVA
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  👤 DADOS DO MEMBRO
┃
┃  🌷 Nome: ${nome}
┃  💎 Plano: ${modalidade}
┃  📅 Validade: ${validade}
┃
┣━━━━━━━━「愛」━━━━━━━━
┃
┃  💖 BENEFÍCIOS VIP
┃
┃  ✦ Acesso aos recursos exclusivos
┃  ✦ Experiência especial na YUMI
┃  ✦ Aproveite sua área VIP!
┃
╰━━━━━━━━━━━━━━━━━━━━╯

🌸 ${config.NOME_DO_BOT}
👑 Powered by: ${config.NOME_DO_DONO}`
}

module.exports = menuVip
