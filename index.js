'use strict'

// ==============================================
// 🌸 YUMI BOT
// Desenvolvido por WSZIN
// Inicialização e conexão WhatsApp
// ==============================================

const fs = require('fs')
const readline = require('readline')
const pino = require('pino')
const qrcode = require('qrcode-terminal')

const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    Browsers
} = require('@itsliaaa/baileys')

const config = require('./config')
const iniciarEventos = require('./sistema/eventos')

// ==============================================
// ⚙️ CONFIGURAÇÕES
// ==============================================

const BOT = {
    nome: config.NOME_DO_BOT || 'YUMI BOT',
    dono: config.NOME_DO_DONO || 'WSZIN',
    contato: config.NUMERO_DO_DONO || '',
    versao: config.VERSAO || '1.0.0',
    sessao: './sessao'
}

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

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})

const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms))

let iniciando = false
let sockAtual = null
let metodoConexao = null
let solicitandoCodigo = false
let reconexaoAgendada = false

// ==============================================
// 🎨 INTERFACE
// ==============================================

function linha() {
    console.log(
        `${C.cinza}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${C.reset}`
    )
}

function iniciarVisual() {
    console.clear()

    console.log('')

    console.log(
`${C.rosa}
██╗   ██╗██╗   ██╗███╗   ███╗██╗
╚██╗ ██╔╝██║   ██║████╗ ████║██║
 ╚████╔╝ ██║   ██║██╔████╔██║██║
  ╚██╔╝  ██║   ██║██║╚██╔╝██║██║
   ██║   ╚██████╔╝██║ ╚═╝ ██║██║
   ╚═╝    ╚═════╝ ╚═╝     ╚═╝╚═╝
${C.reset}`
    )

    console.log(
        `${C.rosaClaro}          ✦ W S Z I N  D E V ✦${C.reset}`
    )

    console.log('')

    linha()

    console.log(
        `${C.cyan}🤖 BOT:${C.reset}       ${C.branco}${BOT.nome}`
    )

    console.log(
        `${C.cyan}👑 DONO:${C.reset}      ${C.branco}${BOT.dono}`
    )

    console.log(
        `${C.cyan}📱 CONTATO:${C.reset}   ${C.branco}${BOT.contato || 'Não configurado'}`
    )

    console.log(
        `${C.cyan}📦 VERSÃO:${C.reset}    ${C.branco}${BOT.versao}`
    )

    console.log(
        `${C.cyan}⚙ NODE:${C.reset}       ${C.branco}${process.version}`
    )

    linha()

    console.log('')
}

// ==============================================
// 📝 LOGS
// ==============================================

function log(texto, cor = C.branco) {
    console.log(`${cor}${texto}${C.reset}`)
}

// ==============================================
// ❓ PERGUNTAS
// ==============================================

function perguntar(texto) {
    return new Promise(resolve => {
        rl.question(texto, resposta => {
            resolve(resposta.trim())
        })
    })
}

// ==============================================
// 🔑 ESCOLHER CONEXÃO
// ==============================================

async function escolherConexao() {
    console.log('')
    linha()

    log('       🌸 MÉTODO DE CONEXÃO YUMI', C.rosa)

    linha()

    console.log('')
    log('  [1] Conectar com QR Code', C.cyan)
    log('  [2] Conectar com código de pareamento', C.cyan)

    console.log('')

    const opcao = await perguntar(
        `${C.rosaClaro}➤ Escolha uma opção: ${C.reset}`
    )

    if (opcao !== '1' && opcao !== '2') {
        log('✖ Opção inválida!', C.vermelho)
        return escolherConexao()
    }

    return opcao
}

// ==============================================
// 📱 SOLICITAR NÚMERO
// ==============================================

async function solicitarNumero() {
    while (true) {
        const resposta = await perguntar(
            `\n${C.cyan}➤ Número com DDI + DDD: ${C.reset}`
        )

        const numero = resposta.replace(/\D/g, '')

        if (numero.length >= 10 && numero.length <= 15) {
            return numero
        }

        log('✖ Número inválido. Tente novamente.', C.vermelho)
    }
}

// ==============================================
// 🔌 INICIALIZAÇÃO
// ==============================================

async function iniciarYumi() {
    if (iniciando) return

    iniciando = true
    reconexaoAgendada = false

    try {
        if (!fs.existsSync(BOT.sessao)) {
            fs.mkdirSync(BOT.sessao, { recursive: true })
        }

        const {
            state,
            saveCreds
        } = await useMultiFileAuthState(BOT.sessao)

        log('🌸 Preparando conexão com WhatsApp...', C.amarelo)

        if (!state.creds.registered) {
            metodoConexao = await escolherConexao()
        } else {
            metodoConexao = null

            log(
                '✔ Sessão encontrada! Reconectando automaticamente...',
                C.verde
            )
        }

        let numero = null

        if (!state.creds.registered && metodoConexao === '2') {
            numero = await solicitarNumero()
        }

        const sock = makeWASocket({
            auth: state,

            logger: pino({
                level: 'silent'
            }),

            browser: Browsers.ubuntu('Chrome'),

            printQRInTerminal: false,

            markOnlineOnConnect: false,

            syncFullHistory: false
        })

        sockAtual = sock

        sock.ev.on('creds.update', saveCreds)

        // ======================================
        // 📩 EVENTOS DA YUMI
        // ======================================

        iniciarEventos(sock)

        // ======================================
        // 🔄 CONTROLE DA CONEXÃO
        // ======================================

        sock.ev.on('connection.update', async update => {
            const {
                connection,
                lastDisconnect,
                qr
            } = update

            if (
                qr &&
                !state.creds.registered &&
                metodoConexao === '1'
            ) {
                console.log('')

                log('📱 ESCANEIE O QR CODE ABAIXO:', C.rosa)

                qrcode.generate(qr, {
                    small: true
                })
            }

            // ==================================
            // 🔑 CÓDIGO DE PAREAMENTO
            // ==================================

            if (
                connection === 'connecting' &&
                !state.creds.registered &&
                metodoConexao === '2' &&
                !solicitandoCodigo
            ) {
                solicitandoCodigo = true

                try {
                    await sleep(3000)

                    if (sock !== sockAtual) return

                    const codigo =
                        await sock.requestPairingCode(numero)

                    console.log('')

                    linha()

                    log('       🌸 YUMI BOT', C.rosa)

                    log(`       CÓDIGO: ${codigo}`, C.cyan)

                    linha()

                    console.log('')

                    log(
                        'Abra WhatsApp → Aparelhos conectados → Conectar com número',
                        C.cinza
                    )

                    console.log('')

                } catch (erro) {
                    solicitandoCodigo = false

                    log(
                        `[ERRO PAREAMENTO] ${erro.message}`,
                        C.vermelho
                    )
                }
            }

            if (connection === 'connecting') {
                log('⚡ Conectando ao WhatsApp...', C.amarelo)
            }

            // ==================================
            // ✅ CONECTADO
            // ==================================

            if (connection === 'open') {
                iniciando = false
                solicitandoCodigo = false

                console.log('')

                linha()

                log('🌸 YUMI BOT CONECTADA COM SUCESSO!', C.verde)

                log(
                    `🤖 Nome: ${BOT.nome}`,
                    C.rosaClaro
                )

                log(
                    `👑 Desenvolvedor: ${BOT.dono}`,
                    C.cyan
                )

                log(
                    `📦 Versão: ${BOT.versao}`,
                    C.branco
                )

                log('⚡ Sistema pronto para receber mensagens!', C.verde)

                linha()

                console.log('')
            }

            // ==================================
            // ❌ CONEXÃO ENCERRADA
            // ==================================

            if (connection === 'close') {
                iniciando = false
                solicitandoCodigo = false

                if (sockAtual === sock) {
                    sockAtual = null
                }

                const codigoErro =
                    lastDisconnect?.error?.output?.statusCode

                if (codigoErro === DisconnectReason.loggedOut) {
                    log(
                        '✖ Sessão encerrada pelo WhatsApp.',
                        C.vermelho
                    )

                    log(
                        'É necessário remover a sessão e realizar um novo pareamento.',
                        C.amarelo
                    )

                    return
                }

                if (reconexaoAgendada) return

                reconexaoAgendada = true

                log(
                    '⚡ Conexão perdida. Tentando reconectar em 5 segundos...',
                    C.amarelo
                )

                await sleep(5000)

                if (reconexaoAgendada) {
                    reconexaoAgendada = false
                    iniciarYumi()
                }
            }
        })

        // ======================================
        // ⚠️ ERROS DO SOCKET
        // ======================================

        sock.ev.on('error', erro => {
            log(
                `[ERRO SOCKET] ${erro.message}`,
                C.vermelho
            )
        })

    } catch (erro) {
        iniciando = false

        log(
            `[ERRO INICIALIZAÇÃO] ${erro.stack || erro.message}`,
            C.vermelho
        )

        await sleep(7000)

        iniciarYumi()
    }
}

// ==============================================
// ⚠️ ERROS GLOBAIS
// ==============================================

process.on('uncaughtException', erro => {
    log(
        `[ERRO GLOBAL] ${erro.stack || erro.message}`,
        C.vermelho
    )
})

process.on('unhandledRejection', erro => {
    log(
        `[PROMISE] ${erro?.stack || erro}`,
        C.vermelho
    )
})

// ==============================================
// 🚀 INICIAR YUMI
// ==============================================

iniciarVisual()

iniciarYumi()
