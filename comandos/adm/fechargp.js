'use strict'

async function fecharGrupo(sock, mensagem) {
    const jid = mensagem.key.remoteJid

    if (!jid.endsWith('@g.us')) {
        return sock.sendMessage(jid, {
            text: '❌ Este comando só pode ser usado em grupos.'
        }, { quoted: mensagem })
    }

    try {
        await sock.groupSettingUpdate(jid, 'announcement')

        await sock.sendMessage(jid, {
            text: '🔒 *GRUPO FECHADO!*\n\nApenas administradores podem enviar mensagens agora.'
        }, { quoted: mensagem })

    } catch (erro) {
        console.log('[FECHARGP] Erro:', erro)

        await sock.sendMessage(jid, {
            text: '❌ Não foi possível fechar o grupo.'
        }, { quoted: mensagem })
    }
}

fecharGrupo.aliases = ['fechargrupo', 'fechar']
fecharGrupo.descricao = 'Fecha o grupo para participantes.'
fecharGrupo.categoria = 'adm'
fecharGrupo.permissao = 'administrador'

module.exports = fecharGrupo
