'use strict'

async function marcarTodos(sock, mensagem, args) {
    const jid = mensagem.key.remoteJid

    if (!jid.endsWith('@g.us')) {
        return sock.sendMessage(jid, {
            text: '❌ Este comando só pode ser usado em grupos.'
        }, { quoted: mensagem })
    }

    try {
        const metadata = await sock.groupMetadata(jid)
        const participantes = metadata.participants || []

        if (!participantes.length) {
            return sock.sendMessage(jid, {
                text: '❌ Não foi possível encontrar os participantes.'
            }, { quoted: mensagem })
        }

        const texto = args.join(' ').trim() || 'Atenção, pessoal!'

        const mencoes = participantes.map(p => p.id)

        const lista = participantes.map(p => {
            const numero = p.id.split('@')[0]
            return `» @${numero}`
        }).join('\n')

        await sock.sendMessage(jid, {
            text: `📢 *${texto}*\n\n${lista}`,
            mentions: mencoes
        }, { quoted: mensagem })

    } catch (erro) {
        console.log('[MARCAR] Erro:', erro)

        await sock.sendMessage(jid, {
            text: '❌ Não foi possível marcar os participantes.'
        }, { quoted: mensagem })
    }
}

marcarTodos.aliases = ['marcartodos', 'todos']
marcarTodos.descricao = 'Menciona todos os participantes do grupo.'
marcarTodos.categoria = 'adm'
marcarTodos.permissao = 'administrador'

module.exports = marcarTodos
