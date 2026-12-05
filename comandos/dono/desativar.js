'use strict'

const config = require('../../config')
const gruposCancelados = require('../../sistema/gruposCancelados')

const POR_PAGINA = 8

async function desativar(sock, mensagem, args) {
    const jidPrivado = mensagem.key.remoteJid

    if (jidPrivado.endsWith('@g.us')) {
        return sock.sendMessage(jidPrivado, {
            text: '❌ Use este comando no privado da YUMI BOT.'
        }, { quoted: mensagem })
    }

    const acao = String(args[0] || '').toLowerCase()

    if (acao === 'escolher') {
        const jidGrupo = args[1]
        const pagina = args[2] || '0'

        if (!jidGrupo || !jidGrupo.endsWith('@g.us')) return

        if (gruposCancelados.estaCancelado(jidGrupo)) {
            return sock.sendMessage(jidPrivado, {
                text: '⚠️ Este grupo já está desativado.'
            }, { quoted: mensagem })
        }

        try {
            const grupos = await sock.groupFetchAllParticipating()
            const grupo = Object.values(grupos || {}).find(
                item => item.id === jidGrupo
            )

            const nomeGrupo = grupo?.subject || 'Grupo sem nome'

            gruposCancelados.cancelar(jidGrupo)

            await sock.sendMessage(jidPrivado, {
                text:
                    '🔴 *BOT DESATIVADO!*\n\n' +
                    'A YUMI BOT foi desativada no grupo:\n' +
                    `🔴 *${nomeGrupo}*\n\n` +
                    'Ninguém poderá usar comandos nesse grupo, nem mesmo o dono.'
            }, { quoted: mensagem })

            return desativar(sock, mensagem, ['pagina', pagina])

        } catch (erro) {
            console.log('[DESATIVAR] Erro:', erro)

            return sock.sendMessage(jidPrivado, {
                text: '❌ Não foi possível desativar este grupo.'
            }, { quoted: mensagem })
        }
    }

    const pagina = acao === 'pagina'
        ? Math.max(0, Number(args[1]) || 0)
        : 0

    try {
        const grupos = await sock.groupFetchAllParticipating()

        const lista = Object.values(grupos || {})
            .filter(grupo => !gruposCancelados.estaCancelado(grupo.id))
            .sort((a, b) =>
                String(a.subject || '').localeCompare(String(b.subject || ''))
            )

        if (!lista.length) {
            return sock.sendMessage(jidPrivado, {
                text: '🌸 Não há grupos ativos para desativar.'
            }, { quoted: mensagem })
        }

        const totalPaginas = Math.ceil(lista.length / POR_PAGINA)
        const paginaAtual = Math.min(pagina, totalPaginas - 1)

        const gruposPagina = lista.slice(
            paginaAtual * POR_PAGINA,
            (paginaAtual + 1) * POR_PAGINA
        )

        const linhas = gruposPagina.map(grupo => ({
            title: `🟢 ${(grupo.subject || 'Grupo sem nome').slice(0, 22)}`,
            description: 'Toque para desativar a YUMI neste grupo',
            rowId: `${config.PREFIXO}desativar escolher ${grupo.id} ${paginaAtual}`
        }))

        if (paginaAtual > 0) {
            linhas.push({
                title: '⬅️ Página anterior',
                description: 'Voltar para os grupos anteriores',
                rowId: `${config.PREFIXO}desativar pagina ${paginaAtual - 1}`
            })
        }

        if (paginaAtual < totalPaginas - 1) {
            linhas.push({
                title: '➡️ Próxima página',
                description: 'Ver mais grupos',
                rowId: `${config.PREFIXO}desativar pagina ${paginaAtual + 1}`
            })
        }

        await sock.sendMessage(jidPrivado, {
            text:
                '🔴 *YUMI BOT — DESATIVAR GRUPO*\n\n' +
                `🟢 Grupos ativos: ${lista.length}\n` +
                `📄 Página ${paginaAtual + 1}/${totalPaginas}\n\n` +
                'Selecione o grupo em que deseja desativar a YUMI:',
            footer: 'YUMI BOT • Controle exclusivo do dono',
            title: '🔐 DESATIVAR BOT',
            buttonText: 'Selecionar grupo',
            sections: [{
                title: 'GRUPOS ATIVOS',
                rows: linhas
            }]
        }, { quoted: mensagem })

    } catch (erro) {
        console.log('[DESATIVAR] Erro:', erro)

        await sock.sendMessage(jidPrivado, {
            text: '❌ Não foi possível carregar os grupos.'
        }, { quoted: mensagem })
    }
}

desativar.aliases = []
desativar.descricao = 'Desativa a YUMI em um grupo escolhido pelo dono.'
desativar.categoria = 'dono'
desativar.permissao = 'dono'

module.exports = desativar
