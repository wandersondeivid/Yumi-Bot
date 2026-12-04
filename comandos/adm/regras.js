'use strict'

const config = require('../../config')
const sistemaRegras = require('../../sistema/regras')
const { ehDono } = require('../../sistema/donos')

function obterTexto(mensagem) {
    return (
        mensagem.message?.conversation ||
        mensagem.message?.extendedTextMessage?.text ||
        mensagem.message?.imageMessage?.caption ||
        mensagem.message?.videoMessage?.caption ||
        ''
    )
}

function escaparRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function regras(sock, mensagem, args) {
    const jid = mensagem.key.remoteJid

    if (!jid.endsWith('@g.us')) {
        return sock.sendMessage(jid, {
            text: '❌ Este comando só pode ser usado em grupos.'
        }, { quoted: mensagem })
    }

    const acao = String(args[0] || '').toLowerCase()

    if (acao !== 'definir' && acao !== 'apagar') {
        try {
            const metadata = await sock.groupMetadata(jid)
            const cadastro = sistemaRegras.consultar(jid)

            const textoRegras =
                metadata.desc ||
                metadata.description ||
                cadastro?.texto ||
                ''

            if (!textoRegras) {
                return sock.sendMessage(jid, {
                    text: '📋 Este grupo ainda não possui regras na descrição.'
                }, { quoted: mensagem })
            }

            return sock.sendMessage(jid, {
                text:
                    '📋 *REGRAS DO GRUPO*\n\n' +
                    textoRegras +
                    '\n\n🌸 _Respeite as regras e mantenha a boa convivência!_'
            }, { quoted: mensagem })

        } catch (erro) {
            console.log('[REGRAS] Erro ao consultar:', erro)

            return sock.sendMessage(jid, {
                text: '❌ Não foi possível consultar as regras do grupo.'
            }, { quoted: mensagem })
        }
    }

    const identificadores = [
        mensagem.key.participantAlt,
        mensagem.key.participant,
        mensagem.key.remoteJidAlt
    ].filter(Boolean)

    const dono = await ehDono(sock, identificadores)

    let administrador = false

    if (!dono) {
        const metadata = await sock.groupMetadata(jid)

        const participante = metadata.participants.find(pessoa => {
            const ids = [
                pessoa.id,
                pessoa.phoneNumber,
                pessoa.lid
            ].filter(Boolean)

            return ids.some(id => identificadores.includes(id))
        })

        administrador =
            participante?.admin === 'admin' ||
            participante?.admin === 'superadmin'
    }

    if (!dono && !administrador) {
        return sock.sendMessage(jid, {
            text: '🚫 Apenas administradores do grupo ou o dono da YUMI BOT podem alterar as regras.'
        }, { quoted: mensagem })
    }

    if (acao === 'definir') {
        const textoOriginal = obterTexto(mensagem)

        const padrao = new RegExp(
            '^\\s*' + escaparRegex(config.PREFIXO) +
            '\\s*regras\\s+definir(?:\\s+|$)',
            'i'
        )

        const correspondencia = textoOriginal.match(padrao)
        const texto = correspondencia
            ? textoOriginal.slice(correspondencia[0].length).trim()
            : ''

        if (!texto) {
            return sock.sendMessage(jid, {
                text: '❌ Informe as regras.\n\nExemplo:\n?regras definir\n1. Respeitar todos.\n2. Proibido spam.'
            }, { quoted: mensagem })
        }

        try {
            await sock.groupUpdateDescription(jid, texto)

            sistemaRegras.apagar(jid)

            return sock.sendMessage(jid, {
                text: '📋 *REGRAS ATUALIZADAS!*\n\nAs regras foram adicionadas diretamente à descrição do grupo.'
            }, { quoted: mensagem })

        } catch (erro) {
            console.log('[REGRAS] Erro ao atualizar descrição:', erro)

            return sock.sendMessage(jid, {
                text: '❌ Não foi possível atualizar a descrição. Verifique se a YUMI BOT é administradora do grupo.'
            }, { quoted: mensagem })
        }
    }

    if (acao === 'apagar') {
        return sock.sendMessage(jid, {
            text: '⚠️ Para apagar as regras, edite a descrição do grupo nas configurações do WhatsApp.'
        }, { quoted: mensagem })
    }
}

regras.aliases = ['regra', 'regrasgrupo']
regras.descricao = 'Consulta ou atualiza as regras na descrição do grupo.'
regras.categoria = 'adm'
regras.permissao = 'todos'

module.exports = regras
