'use strict'

const fs = require('fs')
const path = require('path')
const { ehDono } = require('./donos')

const CAMINHO = path.join(__dirname, '../banco-de-dados/antilink.json')

function carregar() {
    try {
        if (!fs.existsSync(CAMINHO)) {
            fs.writeFileSync(CAMINHO, '{}')
        }

        return JSON.parse(fs.readFileSync(CAMINHO, 'utf8'))
    } catch (erro) {
        console.log('[ANTILINK] Erro ao carregar:', erro)
        return {}
    }
}

function salvar(dados) {
    fs.writeFileSync(CAMINHO, JSON.stringify(dados, null, 4))
}

function estaAtivo(jid) {
    const dados = carregar()
    return dados[jid] === true
}

function configurar(jid, estado) {
    const dados = carregar()
    dados[jid] = estado
    salvar(dados)
    return estado
}

function contemLink(texto) {
    return /(?:https?:\/\/|www\.|chat\.whatsapp\.com\/|wa\.me\/|t\.me\/|discord\.gg\/|discord\.com\/invite\/|(?:[a-z0-9-]+\.)+(?:com|net|org|br|io|gg|me|app|site|online|info)\b)/i.test(texto)
}

function obterIdentificadores(mensagem) {
    return [
        mensagem.key.participant,
        mensagem.key.participantAlt,
        mensagem.key.remoteJidAlt
    ].filter(Boolean)
}

async function verificarMensagem(sock, mensagem, texto) {
    const jid = mensagem.key.remoteJid

    if (!jid || !jid.endsWith('@g.us')) return false
    if (!estaAtivo(jid)) return false
    if (!texto || !contemLink(texto)) return false

    const identificadores = obterIdentificadores(mensagem)

    if (await ehDono(sock, identificadores)) return false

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

        const ehAdmin =
            participante?.admin === 'admin' ||
            participante?.admin === 'superadmin'

        if (ehAdmin) return false

        try {
            await sock.sendMessage(jid, {
                delete: mensagem.key
            })
        } catch (erro) {
            console.log('[ANTILINK] Não foi possível apagar:', erro)
        }

        await sock.sendMessage(jid, {
            text: '🚫 @' + (identificadores[0] || '').split('@')[0] +
                ', links não são permitidos neste grupo!',
            mentions: identificadores
        })

        return true

    } catch (erro) {
        console.log('[ANTILINK] Erro:', erro)
        return false
    }
}

module.exports = {
    carregar,
    salvar,
    estaAtivo,
    configurar,
    contemLink,
    verificarMensagem
}
