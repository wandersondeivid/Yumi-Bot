'use strict'

const antiLink = require('../../sistema/antilink')

async function antilink(sock, mensagem, args) {
    const jid = mensagem.key.remoteJid

    if (!jid.endsWith('@g.us')) {
        return sock.sendMessage(jid, {
            text: '❌ Este comando só pode ser usado em grupos.'
        }, { quoted: mensagem })
    }

    const opcao = String(args[0] || '').toLowerCase()

    if (!['on', 'off'].includes(opcao)) {
        const estado = antiLink.estaAtivo(jid)

        return sock.sendMessage(jid, {
            text:
                '🔗 *CONFIGURAÇÃO ANTI-LINK*\n\n' +
                `Status: ${estado ? '🟢 Ativado' : '🔴 Desativado'}\n\n` +
                'Como utilizar:\n' +
                '• ?antilink on — Ativar proteção\n' +
                '• ?antilink off — Desativar proteção'
        }, { quoted: mensagem })
    }

    antiLink.configurar(jid, opcao === 'on')

    await sock.sendMessage(jid, {
        text: opcao === 'on'
            ? '🛡️ *ANTI-LINK ATIVADO!*\n\nLinks enviados por participantes comuns serão removidos.'
            : '🔓 *ANTI-LINK DESATIVADO!*\n\nA proteção contra links foi desligada.'
    }, { quoted: mensagem })
}

antilink.aliases = ['antilinks', 'linkblock']
antilink.descricao = 'Ativa ou desativa a proteção contra links.'
antilink.categoria = 'adm'
antilink.permissao = 'administrador'

module.exports = antilink
