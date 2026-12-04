'use strict'

async function abrirGrupo(sock, mensagem) {
    const jid = mensagem.key.remoteJid

    if (!jid.endsWith('@g.us')) {
        return sock.sendMessage(jid, {
            text: '❌ Este comando só pode ser usado em grupos.'
        }, { quoted: mensagem })
    }

    try {
        await sock.groupSettingUpdate(jid, 'not_announcement')

        await sock.sendMessage(jid, {
            text: '🔓 *GRUPO ABERTO!*\n\nTodos os participantes podem enviar mensagens novamente.'
        }, { quoted: mensagem })

    } catch (erro) {
        console.log('[ABRIRGP] Erro:', erro)

        await sock.sendMessage(jid, {
            text: '❌ Não foi possível abrir o grupo.'
        }, { quoted: mensagem })
    }
}

abrirGrupo.aliases = ['abrirgrupo', 'abrir']
abrirGrupo.descricao = 'Abre o grupo para todos os participantes.'
abrirGrupo.categoria = 'adm'
abrirGrupo.permissao = 'administrador'

module.exports = abrirGrupo
