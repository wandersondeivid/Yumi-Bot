'use strict'

const config = require('../../config')
const sistema = require('../../sistema/multiprefixos')
const { ehDonoPrincipalComSocket } = require('../../sistema/donos')

async function prefixos(sock, mensagem, args) {
    const identificadores = [
        mensagem.key.participantAlt,
        mensagem.key.participant,
        mensagem.key.remoteJidAlt,
        mensagem.key.remoteJid
    ].filter(Boolean)

    const autorizado = await ehDonoPrincipalComSocket(
        sock,
        identificadores
    )

    if (!autorizado) {
        return sock.sendMessage(mensagem.key.remoteJid, {
            text: '❌ Apenas o dono principal pode administrar os prefixos.'
        }, { quoted: mensagem })
    }

    const acao = String(args[0] || 'listar').toLowerCase()
    const prefixo = args[1]

    const principal = String(config.PREFIXO || '?')
    const adicionais = sistema.carregar().prefixos

    if (['listar', 'list'].includes(acao)) {
        const lista = adicionais.length
            ? adicionais.map(item => `  • ${item}`).join('\n')
            : '  • Nenhum prefixo adicional cadastrado.'

        return sock.sendMessage(mensagem.key.remoteJid, {
            text:
`┏━━━━━━━━ 🌸 MULTIPREFIXOS ━━━━━━━━┓
┃ Prefixo principal: ${principal}
┃
┃ Prefixos adicionais:
${lista}
┃
┃ Como usar:
┃ ${principal}prefixos add !
┃ ${principal}prefixos remover !
┃ ${principal}prefixos resetar
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`
        }, { quoted: mensagem })
    }

    if (['add', 'adicionar'].includes(acao)) {
        if (!prefixo) {
            return sock.sendMessage(mensagem.key.remoteJid, {
                text: `❌ Informe o prefixo.\nExemplo: ${principal}prefixos add !`
            }, { quoted: mensagem })
        }

        if (prefixo.length > 3 || /\s/.test(prefixo)) {
            return sock.sendMessage(mensagem.key.remoteJid, {
                text: '❌ O prefixo deve ter até 3 caracteres e não pode conter espaços.'
            }, { quoted: mensagem })
        }

        const resultado = sistema.adicionar(prefixo)

        if (!resultado.sucesso) {
            const erros = {
                principal: 'Esse já é o prefixo principal.',
                existe: 'Esse prefixo já está cadastrado.'
            }

            return sock.sendMessage(mensagem.key.remoteJid, {
                text: `❌ ${erros[resultado.motivo] || 'Não foi possível adicionar esse prefixo.'}`
            }, { quoted: mensagem })
        }

        return sock.sendMessage(mensagem.key.remoteJid, {
            text: `✅ Prefixo ${prefixo} adicionado com sucesso!\nAgora você pode usar ${prefixo} antes dos comandos.`
        }, { quoted: mensagem })
    }

    if (['remover', 'remove', 'del'].includes(acao)) {
        if (!prefixo) {
            return sock.sendMessage(mensagem.key.remoteJid, {
                text: `❌ Informe o prefixo que deseja remover.\nExemplo: ${principal}prefixos remover !`
            }, { quoted: mensagem })
        }

        const resultado = sistema.remover(prefixo)

        if (!resultado.sucesso) {
            const erros = {
                principal: 'O prefixo principal não pode ser removido por aqui.',
                nao_existe: 'Esse prefixo não está cadastrado.'
            }

            return sock.sendMessage(mensagem.key.remoteJid, {
                text: `❌ ${erros[resultado.motivo] || 'Não foi possível remover esse prefixo.'}`
            }, { quoted: mensagem })
        }

        return sock.sendMessage(mensagem.key.remoteJid, {
            text: `✅ Prefixo ${prefixo} removido com sucesso!`
        }, { quoted: mensagem })
    }

    if (['resetar', 'reset', 'limpar'].includes(acao)) {
        sistema.resetar()

        return sock.sendMessage(mensagem.key.remoteJid, {
            text: `✅ Multiprefixos resetados!\nA YUMI BOT voltou a aceitar somente o prefixo principal: ${principal}`
        }, { quoted: mensagem })
    }

    return sock.sendMessage(mensagem.key.remoteJid, {
        text:
`❌ Opção inválida.

Use:
${principal}prefixos
${principal}prefixos add !
${principal}prefixos remover !
${principal}prefixos resetar`
    }, { quoted: mensagem })
}

prefixos.aliases = ['prefixo', 'multiprefix', 'prefixos']
prefixos.descricao = 'Gerencia os prefixos adicionais do bot'
prefixos.categoria = 'Configurações'
prefixos.permissao = 'dono'

module.exports = prefixos
