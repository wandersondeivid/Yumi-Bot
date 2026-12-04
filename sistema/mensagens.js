'use strict'

const config = require('../config')
const permissoes = require('../variaveis/permissoes')
const mensagens = require('../variaveis/mensagens')
const { ehDono: ehProprietario } = require('./donos')
const antiLink = require('./antilink')
const gruposCancelados = require('./gruposCancelados')

async function verificarAdministrador(sock, jid, identificadores) {
    if (!jid.endsWith('@g.us')) return false

    try {
        const metadata = await sock.groupMetadata(jid)

        const participante = metadata.participants.find(pessoa => {
            const ids = [
                pessoa.id,
                pessoa.phoneNumber,
                pessoa.lid
            ].filter(Boolean)

            return ids.some(id => identificadores.includes(id))
        })

        return (
            participante?.admin === 'admin' ||
            participante?.admin === 'superadmin'
        )
    } catch (erro) {
        console.log('[PERMISSOES] Erro ao verificar administrador:', erro)
        return false
    }
}

async function processarMensagem(sock, mensagem, comandos) {
    try {
        if (!mensagem.message) return

        const jid = mensagem.key.remoteJid
        if (!jid) return

        const identificadores = [
            mensagem.key.participantAlt,
            mensagem.key.participant,
            mensagem.key.remoteJidAlt,
            jid
        ].filter(Boolean)

        const ehDono = await ehProprietario(sock, identificadores)

        const remetente =
            identificadores.find(id => id.includes('@s.whatsapp.net')) ||
            identificadores.find(id => id.endsWith('@lid')) ||
            identificadores[0] ||
            jid

        const numero = remetente.split('@')[0].split(':')[0]

        if (!remetente.endsWith('@lid')) {
            if (permissoes.verificarBloqueado(numero)) return
        }

        if (permissoes.GRUPOS_BLOQUEADOS.includes(jid)) return

        const parametrosFluxo =
            mensagem.message.interactiveResponseMessage
                ?.nativeFlowResponseMessage?.paramsJson

        let comandoSelecionado = ''

        if (parametrosFluxo) {
            try {
                const resposta = JSON.parse(parametrosFluxo)

                comandoSelecionado =
                    resposta.id ||
                    resposta.rowId ||
                    resposta.selectedId ||
                    resposta.selectedRowId ||
                    ''
            } catch {}
        }

        const texto =
            mensagem.message.conversation ||
            mensagem.message.extendedTextMessage?.text ||
            mensagem.message.imageMessage?.caption ||
            mensagem.message.videoMessage?.caption ||
            mensagem.message.listResponseMessage?.singleSelectReply?.selectedRowId ||
            mensagem.message.buttonsResponseMessage?.selectedButtonId ||
            mensagem.message.templateButtonReplyMessage?.selectedId ||
            comandoSelecionado ||
            ''

        if (!texto) return

        // Proteção automática contra links
        const linkBloqueado = await antiLink.verificarMensagem(
            sock,
            mensagem,
            texto
        )

        if (linkBloqueado) return

        const prefixo = config.PREFIXO

        if (!texto.startsWith(prefixo)) return

        const partes = texto.slice(prefixo.length).trim().split(/\s+/)
        const nomeComando = (partes.shift() || '').toLowerCase()
        const args = partes

        if (!nomeComando) return

        // Bloqueio de comandos em grupos cancelados
        if (
            jid.endsWith('@g.us') &&
            gruposCancelados.estaCancelado(jid) &&
            !ehDono
        ) {
            const ehAdmin = await verificarAdministrador(
                sock,
                jid,
                identificadores
            )

            if (!ehAdmin) return
        }

        if (!comandos.has(nomeComando)) {
            return sock.sendMessage(jid, {
                text: '❌ Comando não encontrado.'
            }, { quoted: mensagem })
        }

        const comando = comandos.get(nomeComando)

        if (comando.permissao === 'dono' && !ehDono) {
            return sock.sendMessage(jid, {
                text: mensagens.SEM_PERMISSAO
            }, { quoted: mensagem })
        }

        if (comando.permissao === 'vip') {
            const autorizado = await permissoes.verificarVip(sock, mensagem)

            if (!autorizado) {
                return sock.sendMessage(jid, {
                    text: '💎 Este comando é exclusivo para membros VIP da YUMI BOT.'
                }, { quoted: mensagem })
            }
        }

        const ehGrupo = jid.endsWith('@g.us')

        if (comando.permissao === 'administrador') {
            if (!ehGrupo) {
                return sock.sendMessage(jid, {
                    text: mensagens.SO_GRUPO
                }, { quoted: mensagem })
            }

            const ehAdmin = await verificarAdministrador(
                sock,
                jid,
                identificadores
            )

            if (!ehAdmin && !ehDono) {
                return sock.sendMessage(jid, {
                    text: mensagens.SEM_PERMISSAO
                }, { quoted: mensagem })
            }
        }

        await comando(sock, mensagem, args)

    } catch (erro) {
        console.log('[MENSAGENS] Erro:', erro)

        try {
            await sock.sendMessage(mensagem.key.remoteJid, {
                text: mensagens.ERRO
            }, { quoted: mensagem })
        } catch {}
    }
}

module.exports = processarMensagem
