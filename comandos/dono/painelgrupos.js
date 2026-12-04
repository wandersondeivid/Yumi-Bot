'use strict'

const gruposCancelados = require('../../sistema/gruposCancelados')
const config = require('../../config')

const POR_PAGINA = 8

async function painelgrupos(sock, mensagem, args) {
    const jidPrivado = mensagem.key.remoteJid

    if (jidPrivado.endsWith('@g.us')) {
        return sock.sendMessage(jidPrivado, {
            text: '❌ Use este painel no privado da YUMI BOT.'
        }, { quoted: mensagem })
    }

    const acao = String(args[0] || '').toLowerCase()

    if (acao === 'alternar') {
        const jidGrupo = args[1]
        const pagina = Math.max(0, Number(args[2]) || 0)

        if (!jidGrupo || !jidGrupo.endsWith('@g.us')) return

        if (gruposCancelados.estaCancelado(jidGrupo)) {
            gruposCancelados.ativar(jidGrupo)
        } else {
            gruposCancelados.cancelar(jidGrupo)
        }

        args = [String(pagina)]
    }

    const pagina = acao === 'pagina'
        ? Math.max(0, Number(args[1]) || 0)
        : Math.max(0, Number(args[0]) || 0)

    try {
        const grupos = await sock.groupFetchAllParticipating()
        const lista = Object.values(grupos || {})
            .sort((a, b) => String(a.subject || '').localeCompare(String(b.subject || '')))

        if (!lista.length) {
            return sock.sendMessage(jidPrivado, {
                text: '❌ A YUMI BOT não está em nenhum grupo.'
            }, { quoted: mensagem })
        }

        const totalPaginas = Math.ceil(lista.length / POR_PAGINA)
        const paginaAtual = Math.min(pagina, totalPaginas - 1)
        const inicio = paginaAtual * POR_PAGINA
        const gruposPagina = lista.slice(inicio, inicio + POR_PAGINA)

        const linhas = gruposPagina.map(grupo => {
            const cancelado = gruposCancelados.estaCancelado(grupo.id)

            return {
                title: `${cancelado ? '🔴' : '🟢'} ${(grupo.subject || 'Grupo sem nome').slice(0, 22)}`,
                description: cancelado
                    ? 'CANCELADO • Toque para ATIVAR'
                    : 'ATIVO • Toque para CANCELAR',
                rowId: `${config.PREFIXO}painelgrupos alternar ${grupo.id} ${paginaAtual}`
            }
        })

        if (paginaAtual > 0) {
            linhas.push({
                title: '⬅️ Página anterior',
                description: 'Voltar para a página anterior',
                rowId: `${config.PREFIXO}painelgrupos pagina ${paginaAtual - 1}`
            })
        }

        if (paginaAtual < totalPaginas - 1) {
            linhas.push({
                title: '➡️ Próxima página',
                description: 'Ver mais grupos',
                rowId: `${config.PREFIXO}painelgrupos pagina ${paginaAtual + 1}`
            })
        }

        const ativos = lista.filter(grupo =>
            !gruposCancelados.estaCancelado(grupo.id)
        ).length

        const cancelados = lista.length - ativos

        await sock.sendMessage(jidPrivado, {
            text:
                '🌸 *YUMI BOT — PAINEL DE GRUPOS*\n\n' +
                `📚 Grupos encontrados: ${lista.length}\n` +
                `🟢 Ativos: ${ativos}\n` +
                `🔴 Cancelados: ${cancelados}\n\n` +
                `📄 Página ${paginaAtual + 1}/${totalPaginas}\n\n` +
                'Selecione um grupo para alterar seu estado:',
            footer: 'YUMI BOT • Controle exclusivo do dono',
            title: '🔐 GERENCIAMENTO DE GRUPOS',
            buttonText: 'Selecionar grupo',
            sections: [{
                title: 'GRUPOS DA YUMI',
                rows: linhas
            }]
        }, { quoted: mensagem })

    } catch (erro) {
        console.log('[PAINEL GRUPOS] Erro:', erro)

        await sock.sendMessage(jidPrivado, {
            text: '❌ Não foi possível carregar os grupos. Verifique a conexão da YUMI.'
        }, { quoted: mensagem })
    }
}

painelgrupos.aliases = ['painelgrupo', 'gerenciargrupos']
painelgrupos.descricao = 'Abre o painel de controle dos grupos da YUMI.'
painelgrupos.categoria = 'dono'
painelgrupos.permissao = 'dono'

module.exports = painelgrupos
