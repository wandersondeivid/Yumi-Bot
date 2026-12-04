'use strict'

const fs = require('fs')
const path = require('path')

const config = require('../config')
const midias = require('../variaveis/midias')

const {
    proto,
    prepareWAMessageMedia,
    generateWAMessageFromContent
} = require('@itsliaaa/baileys')

async function menus(sock, mensagem) {
    const jid = mensagem.key.remoteJid

    const caminhoImagem = path.join(
        __dirname,
        '..',
        midias.IMAGEM_MENU
    )

    if (!fs.existsSync(caminhoImagem)) {
        return sock.sendMessage(jid, {
            text: '❌ Imagem da central de menus não encontrada.'
        }, { quoted: mensagem })
    }

    const imagem = await prepareWAMessageMedia(
        {
            image: fs.readFileSync(caminhoImagem)
        },
        {
            upload: sock.waUploadToServer
        }
    )

    const prefixo = config.PREFIXO

    const menusDisponiveis = [
        ['🎮 BRINCADEIRAS', 'Jogos e diversão', 'brincadeiras'],
        ['🌸 MENU BÁSICO', 'Menu principal da YUMI', 'menubasico'],
        ['⚔️ MENU RPG', 'Sistema de RPG', 'menurpg'],
        ['📥 DOWNLOADS', 'Comandos de download', 'downloads'],
        ['👑 MENU DONO', 'Comandos exclusivos do dono', 'menudono'],
        ['🛡️ MENU ADM', 'Comandos de administração', 'menuadm'],
        ['🎭 MENU FIGURINHAS', 'Comandos de figurinhas', 'menufig'],
        ['💎 MENU VIP', 'Menu exclusivo para membros VIP', 'menuvip']
    ]

    const linhas = menusDisponiveis.map(([titulo, descricao, comando]) => ({
        header: '',
        title: titulo,
        description: descricao,
        id: `${prefixo}${comando}`
    }))

    const interactiveMessage = proto.Message.InteractiveMessage.create({
        header: proto.Message.InteractiveMessage.Header.create({
            title: '🌸 YUMI BOT',
            subtitle: 'CENTRAL DE MENUS',
            hasMediaAttachment: true,
            imageMessage: imagem.imageMessage
        }),

        body: proto.Message.InteractiveMessage.Body.create({
            text: 'Escolha abaixo qual menu deseja visualizar:'
        }),

        footer: proto.Message.InteractiveMessage.Footer.create({
            text: 'YUMI BOT • Todos os menus em um só lugar'
        }),

        nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
            buttons: [{
                name: 'single_select',
                buttonParamsJson: JSON.stringify({
                    title: '📚 SELECIONAR MENU',
                    sections: [{
                        title: 'MENUS DISPONÍVEIS',
                        rows: linhas
                    }]
                })
            }]
        })
    })

    await sock.sendMessage(jid, {
        react: {
            text: '📚',
            key: mensagem.key
        }
    })

    const mensagemGerada = generateWAMessageFromContent(
        jid,
        {
            viewOnceMessage: {
                message: {
                    messageContextInfo: {
                        deviceListMetadata: {},
                        deviceListMetadataVersion: 2
                    },
                    interactiveMessage
                }
            }
        },
        {
            userJid: sock.user.id
        }
    )

    await sock.relayMessage(
        jid,
        mensagemGerada.message,
        {
            messageId: mensagemGerada.key.id
        }
    )
}

menus.aliases = [
    'menu',
    'menus',
    'lista',
    'listademenus',
    'menulista'
]

menus.descricao = 'Abre a central interativa de menus.'
menus.categoria = 'Menus'

module.exports = menus
