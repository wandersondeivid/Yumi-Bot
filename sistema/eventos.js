'use strict'

const processarMensagem = require('./mensagens')
const boasVindas = require('./boasVindas')
const carregador = require('./carregador')

let comandos = carregador()

// ==========================================
// 🕒 FILTRO DE MENSAGENS ANTIGAS
// ==========================================

const INICIO_EXECUCAO = Math.floor(Date.now() / 1000)

function mensagemRecente(mensagem) {
    const timestamp = Number(mensagem?.messageTimestamp || 0)
    return timestamp >= INICIO_EXECUCAO
}

// ==========================================
// 📝 EXTRAIR TEXTO
// ==========================================

function extrairTexto(mensagem) {
    const msg = mensagem?.message || {}

    const conteudo =
        msg.ephemeralMessage?.message ||
        msg.viewOnceMessage?.message ||
        msg.viewOnceMessageV2?.message ||
        msg

    return (
        conteudo.conversation ||
        conteudo.extendedTextMessage?.text ||
        conteudo.imageMessage?.caption ||
        conteudo.videoMessage?.caption ||
        conteudo.documentMessage?.caption ||
        conteudo.buttonsResponseMessage?.selectedButtonId ||
        conteudo.listResponseMessage?.singleSelectReply?.selectedRowId ||
        conteudo.templateButtonReplyMessage?.selectedId ||
        conteudo.interactiveResponseMessage?.body?.text ||
        ''
    )
}

// ==========================================
// 🎨 CORES DO TERMINAL
// ==========================================

const C = {
    reset: '\x1b[0m',
    rosa: '\x1b[38;5;198m',
    rosaClaro: '\x1b[38;5;213m',
    cyan: '\x1b[38;5;45m',
    verde: '\x1b[38;5;46m',
    amarelo: '\x1b[38;5;226m',
    cinza: '\x1b[38;5;245m',
    branco: '\x1b[97m',
    vermelho: '\x1b[38;5;196m'
}

// ==========================================
// 👤 IDENTIFICAR REMETENTE
// ==========================================

function identificarRemetente(mensagem) {
    const remoteJid = mensagem?.key?.remoteJid || ''
    const participante = mensagem?.key?.participant || ''

    const grupo = remoteJid.endsWith('@g.us')

    const remetente = grupo
        ? participante || remoteJid
        : remoteJid

    let identificacao = remetente

    if (remetente.endsWith('@s.whatsapp.net')) {
        identificacao = remetente.replace('@s.whatsapp.net', '')
    }

    if (remetente.endsWith('@lid')) {
        identificacao = `${remetente} (LID)`
    }

    if (remetente.endsWith('@g.us')) {
        identificacao = 'Identificação indisponível'
    }

    return {
        grupo,
        remoteJid,
        remetente,
        identificacao
    }
}

// ==========================================
// 📩 PAINEL DE MENSAGENS
// ==========================================

function painelMensagem(mensagem) {
    const dados = identificarRemetente(mensagem)

    const nome =
        mensagem?.pushName ||
        'Desconhecido'

    const texto = extrairTexto(mensagem)

    const tipo =
        Object.keys(mensagem?.message || {})[0] ||
        'Desconhecido'

    console.log('')

    console.log(
        `${C.rosa}┏━━━━━━━━━━ 🌸 YUMI BOT ━━━━━━━━━━┓${C.reset}`
    )

    console.log(
        `${C.cyan}┃ Nome: ${C.branco}${nome}${C.reset}`
    )

    console.log(
        `${C.cyan}┃ De: ${C.branco}${dados.identificacao}${C.reset}`
    )

    console.log(
        `${C.cyan}┃ Grupo: ${C.branco}${dados.grupo ? dados.remoteJid : 'Não'}${C.reset}`
    )

    console.log(
        `${C.cyan}┃ Local: ${C.branco}${dados.grupo ? 'Grupo' : 'Privado'}${C.reset}`
    )

    console.log(
        `${C.cyan}┃ Tipo: ${C.branco}${tipo}${C.reset}`
    )

    console.log(
        `${C.cyan}┃ Mensagem: ${C.branco}${texto || '[Mídia ou conteúdo sem texto]'}${C.reset}`
    )

    console.log(
        `${C.rosa}┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛${C.reset}`
    )

    console.log('')
}

// ==========================================
// 🚀 INICIAR EVENTOS
// ==========================================

function iniciarEventos(sock) {

    // ======================================
    // 📩 MENSAGENS RECEBIDAS
    // ======================================

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return

        for (const mensagem of messages) {
            if (!mensagem?.message || !mensagem?.key) continue
            if (mensagem.key.fromMe) continue
            if (!mensagemRecente(mensagem)) continue

            try {
                painelMensagem(mensagem)

                await processarMensagem(
                    sock,
                    mensagem,
                    comandos
                )

            } catch (erro) {
                console.error(
                    `${C.vermelho}[EVENTOS] Erro ao processar mensagem:${C.reset}`,
                    erro
                )
            }
        }
    })

    // ======================================
    // 👋 BOAS-VINDAS
    // ======================================

    sock.ev.on('group-participants.update', async atualizacao => {
        try {
            await boasVindas(sock, atualizacao)

        } catch (erro) {
            console.error(
                '[EVENTOS] Erro no boas-vindas:',
                erro
            )
        }
    })

    // ======================================
    // 🔄 RECARREGAMENTO AUTOMÁTICO
    // ======================================

    carregador.monitorar(novosComandos => {
        comandos = novosComandos

        console.log(
            `${C.rosa}[YUMI]${C.reset} ${C.verde}Comandos atualizados: ${comandos.size} disponíveis${C.reset}`
        )
    })

    console.log('')

    console.log(
        `${C.rosa}[YUMI BOT]${C.reset} ${C.verde}Eventos registrados com sucesso!${C.reset}`
    )

    console.log(
        `${C.cyan}[YUMI BOT]${C.reset} ${comandos.size} comandos carregados.`
    )

    console.log('')
}

// ==========================================
// 📦 ACESSO AOS COMANDOS
// ==========================================

function getComandos() {
    return comandos
}

function recarregar() {
    comandos = carregador.recarregar()
    return comandos
}

// ==========================================
// 📤 EXPORTAÇÕES
// ==========================================

module.exports = iniciarEventos
module.exports.getComandos = getComandos
module.exports.recarregar = recarregar
