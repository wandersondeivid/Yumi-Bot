'use strict'

const fs = require('fs')
const path = require('path')

const config = require('../config')

const {
  proto,
  prepareWAMessageMedia,
  generateWAMessageFromContent
} = require('@itsliaaa/baileys')

const MENUS = [
  ['🎮 BRINCADEIRAS', 'Jogos e diversão', 'brincadeiras'],
  ['🌸 MENU BÁSICO', 'Menu principal da YUMI', 'menubasico'],
  ['⚔️ MENU RPG', 'Sistema de RPG', 'menurpg'],
  ['📥 DOWNLOADS', 'Comandos de download', 'downloads'],
  ['👑 MENU DONO', 'Comandos exclusivos do dono', 'menudono'],
  ['🛡️ MENU ADM', 'Comandos de administração', 'menuadm'],
  ['🎭 MENU FIGURINHAS', 'Comandos de figurinhas', 'menufig'],
  ['💎 MENU VIP', 'Menu exclusivo para membros VIP', 'menuvip']
]

function resolverCaminho(caminhoRelativo) {
  if (!caminhoRelativo) return null

  if (
    caminhoRelativo.startsWith('./') ||
    caminhoRelativo.startsWith('../')
  ) {
    return path.join(__dirname, '..', caminhoRelativo)
  }

  return path.isAbsolute(caminhoRelativo)
    ? caminhoRelativo
    : path.join(__dirname, '..', caminhoRelativo)
}

async function enviarMenu(
  sock,
  mensagem,
  texto,
  caminhoImg,
  opcoes = {}
) {
  const jid = mensagem.key.remoteJid
  const prefixo = config.PREFIXO || '?'

  const menusDisponiveis = MENUS
    .filter(([, , comando]) => comando !== opcoes.menuAtual)
    .map(([titulo, descricao, comando]) => ({
      header: '',
      title: titulo,
      description: descricao,
      id: `${prefixo}${comando}`
    }))

  let imagem = null

  const caminhoFinal = resolverCaminho(caminhoImg)

  if (caminhoFinal && fs.existsSync(caminhoFinal)) {
    imagem = await prepareWAMessageMedia(
      {
        image: fs.readFileSync(caminhoFinal)
      },
      {
        upload: sock.waUploadToServer
      }
    )
  }

  const cabecalho = {
    title: '🌸 YUMI BOT',
    subtitle: opcoes.subtitulo || 'MENU DE COMANDOS',
    hasMediaAttachment: Boolean(imagem)
  }

  if (imagem) {
    cabecalho.imageMessage = imagem.imageMessage
  }

  const interactiveMessage =
    proto.Message.InteractiveMessage.create({
      header: proto.Message.InteractiveMessage.Header.create(
        cabecalho
      ),

      body: proto.Message.InteractiveMessage.Body.create({
        text: texto
      }),

      footer: proto.Message.InteractiveMessage.Footer.create({
        text: 'YUMI BOT • Escolha outro menu quando quiser'
      }),

      nativeFlowMessage:
        proto.Message.InteractiveMessage.NativeFlowMessage.create({
          buttons: [
            {
              name: 'single_select',
              buttonParamsJson: JSON.stringify({
                title: '📚 TROCAR DE MENU',
                sections: [
                  {
                    title: 'OUTROS MENUS DISPONÍVEIS',
                    rows: menusDisponiveis
                  }
                ]
              })
            }
          ]
        })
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

module.exports = enviarMenu
