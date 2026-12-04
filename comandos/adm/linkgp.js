'use strict'

async function linkGrupo(sock, mensagem) {
    const jid = mensagem.key.remoteJid

    if (!jid.endsWith('@g.us')) {
        return sock.sendMessage(jid, {
            text: '❌ Este comando só pode ser usado em grupos.'
        }, { quoted: mensagem })
    }

    try {
        const codigo = await sock.groupInviteCode(jid)

        await sock.sendMessage(jid, {
            text: `🔗 *LINK DE CONVITE DO GRUPO*\n\nhttps://chat.whatsapp.com/${codigo}\n\n⚠️ Compartilhe com responsabilidade!`
        }, { quoted: mensagem })

    } catch (erro) {
        console.log('[LINKGP] Erro:', erro)

        await sock.sendMessage(jid, {
            text: '❌ Não foi possível obter o link de convite.'
        }, { quoted: mensagem })
    }
}

linkGrupo.aliases = ['linkgrupo', 'convite']
linkGrupo.descricao = 'Obtém o link de convite do grupo.'
linkGrupo.categoria = 'adm'
linkGrupo.permissao = 'administrador'

module.exports = linkGrupo
