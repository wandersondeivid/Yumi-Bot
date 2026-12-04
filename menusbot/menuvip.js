'use strict'

const config = require('../config')

function menuVip(mensagem, dados = {}) {
  const p = config.PREFIXO
  const nome = mensagem.pushName || 'Membro VIP'

  const modalidade =
    dados.tipo === 'permanente'
      ? 'VIP PERMANENTE'
      : dados.tipo === 'temporario'
        ? 'VIP TEMPORÁRIO'
        : 'ACESSO DO DONO'

  const validade = dados.validade || 'Sem vencimento'

  return `╭━━━〔 💎 MENU VIP 〕━━━╮
┃
┃  🌸 ${config.NOME_DO_BOT}
┃  👑 ÁREA EXCLUSIVA VIP
┃
┣━━━〔 👤 MEMBRO 〕━━━
┃
┃ 🌷 Nome: ${nome}
┃ 💎 Plano: ${modalidade}
┃ 📅 Validade: ${validade}
┃
┣━━━〔 ✨ ÁREA VIP 〕━━━
┃
┃ 🌸 Seus benefícios exclusivos
┃ 🌸 Recursos especiais
┃ 🌸 Novidades da YUMI
┃
┣━━━〔 💖 INFORMAÇÕES 〕━━━
┃
┃ 🌷 Seu acesso está ativo!
┃ 🌷 Aproveite sua experiência VIP.
┃
╰━━━━━━━━━━━━━━━━━━━━╯

👑 Powered by: ${config.NOME_DO_DONO}
🌸 ${config.NOME_DO_BOT}`
}

module.exports = menuVip
