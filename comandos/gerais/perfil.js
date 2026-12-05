'use strict'

const config = require('../../config')
const os = require('os')
const fs = require('fs')
const path = require('path')

const {
    proto,
    generateWAMessageFromContent
} = require('@itsliaaa/baileys')

const INSTAGRAM_DONO = 'https://www.instagram.com/wszinx7.rlk33?avpt=ZmtkbHltd2NwejB1'

function formatarTempo(segundos) {
    const dias = Math.floor(segundos / 86400)
    const horas = Math.floor((segundos % 86400) / 3600)
    const minutos = Math.floor((segundos % 3600) / 60)
    const segundosRestantes = Math.floor(segundos % 60)

    return [
        dias ? `${dias}d` : null,
        horas ? `${horas}h` : null,
        minutos ? `${minutos}min` : null,
        `${segundosRestantes}s`
    ].filter(Boolean).join(' ')
}

function obterVersaoBaileys() {
    try {
        const caminho = path.join(
            __dirname,
            '../../node_modules/@itsliaaa/baileys/package.json'
        )

        return JSON.parse(fs.readFileSync(caminho, 'utf8')).version
    } catch {
        return '0.5.6'
    }
}

async function perfil(sock, mensagem) {
    const jid = mensagem.key.remoteJid

    const texto =
`╭━━━〔 🌸 *YUMI BOT* 〕━━━╮
┃
┃ 🤖 *INFORMAÇÕES DA BOT*
┃
┃ ✧ Nome: ${config.NOME_DO_BOT}
┃ ✧ Versão: ${config.VERSAO}
┃ ✧ Dono: ${config.NOME_DO_DONO}
┃ ✧ Desenvolvedor: WSZIN
┃
┣━━━━━━━━━━━━━━━━━━
┃ ⚙️ *INFORMAÇÕES TÉCNICAS*
┃
┃ ✧ Baileys: ${obterVersaoBaileys()}
┃ ✧ Node.js: ${process.version}
┃ ✧ Prefixo: ${config.PREFIXO}
┃ ✧ Linguagem: ${config.IDIOMA}
┃ ✧ Plataforma: Android / Termux
┃ ✧ Arquitetura: ${process.arch}
┃
┣━━━━━━━━━━━━━━━━━━
┃ 📊 *DESEMPENHO*
┃
┃ ✧ Online há: ${formatarTempo(process.uptime())}
┃ ✧ Memória: ${(process.memoryUsage().rss / 1024 / 1024).toFixed(1)} MB
┃ ✧ Sistema: ${os.type()}
┃
┣━━━━━━━━━━━━━━━━━━
┃ 💗 *SOBRE A YUMI*
┃
┃ Uma bot feita para transformar
┃ conversas em experiências únicas.
┃
┃ 「 Tecnologia, dedicação e evolução. 」
┃
╰━━━━━━━━━━━━━━━━━━╯

🌸 *Obrigada por utilizar a YUMI BOT!*`

    const mensagemInterativa = proto.Message.InteractiveMessage.create({
        body: proto.Message.InteractiveMessage.Body.create({
            text: texto
        }),

        footer: proto.Message.InteractiveMessage.Footer.create({
            text: 'YUMI BOT • Perfil oficial'
        }),

        header: proto.Message.InteractiveMessage.Header.create({
            title: '🌸 YUMI BOT',
            hasMediaAttachment: false
        }),

        nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
            buttons: [
                {
                    name: 'cta_url',
                    buttonParamsJson: JSON.stringify({
                        display_text: '📸 Instagram do Dono',
                        url: INSTAGRAM_DONO,
                        merchant_url: INSTAGRAM_DONO
                    })
                }
            ]
        })
    })

    const mensagemFinal = generateWAMessageFromContent(
        jid,
        {
            viewOnceMessage: {
                message: {
                    messageContextInfo: {
                        deviceListMetadata: {},
                        deviceListMetadataVersion: 2
                    },
                    interactiveMessage: mensagemInterativa
                }
            }
        },
        { quoted: mensagem }
    )

    await sock.relayMessage(jid, mensagemFinal.message, {
        messageId: mensagemFinal.key.id
    })
}

perfil.aliases = ['infobot', 'botinfo']
perfil.descricao = 'Mostra o perfil e as informações da YUMI BOT.'
perfil.categoria = 'gerais'
perfil.permissao = 'todos'

module.exports = perfil
