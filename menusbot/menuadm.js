'use strict'

const config = require('../config')

function menuadm() {
    const p = config.PREFIXO

    return `
╭━━━━━━━━━━━━━━━━━━━━━━━━━━╮
┃     ✦  Y U M I   B O T  ✦
┃       ADMINISTRATION
╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯

      ┏━━━━━━━━━━━━━━━━━━┓
      ┃  🛡️ CENTRAL ADM  ┃
      ┗━━━━━━━━━━━━━━━━━━┛

╭─〔 👥 GERENCIAMENTO 〕
│
│  ◈ ${p}ban @membro
│  ◈ ${p}promover @membro
│  ◈ ${p}rebaixar @membro
│  ◈ ${p}marcar [mensagem]
│
╰──────────────────────────

╭─〔 ⚙️ CONTROLE DO GRUPO 〕
│
│  ◈ ${p}fechargp
│  ◈ ${p}abrirgp
│  ◈ ${p}linkgp
│  ◈ ${p}bv
│
╰──────────────────────────

╭─〔 🔐 SISTEMA DE PROTEÇÃO 〕
│
│  ◈ ${p}antilink on
│  ◈ ${p}antilink off
│
╰──────────────────────────

╭─〔 📜 REGRAS DO GRUPO 〕
│
│  ◈ ${p}regras
│  ◈ ${p}regras definir [texto]
│  ◈ ${p}regras apagar
│
╰──────────────────────────

╭━━━━━━━━━━━━━━━━━━━━━━━━━━╮
┃  🌸 YUMI BOT • VERSÃO ${config.VERSAO}
┃  📅 ${config.DATA}
┃  🕒 ${config.HORA}
┃
┃  ✦ POWERED BY: ${config.NOME_DO_DONO}
╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯
`
}

module.exports = menuadm
