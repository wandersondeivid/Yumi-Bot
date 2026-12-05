'use strict'

const fs = require('fs')
const path = require('path')

const config = require('../../config')

const RAIZ = path.join(__dirname, '../..')

const PASTAS = [
    path.join(RAIZ, 'comandos')
]

const CATEGORIAS = {
    adm: '🛡️ ADMINISTRAÇÃO',
    dono: '👑 DONO',
    gerais: '🌸 GERAIS',
    jogos: '🎮 JOGOS',
    diversao: '😂 DIVERSÃO',
    midia: '🎨 MÍDIA',
    vip: '💎 VIP',
    menus: '📚 MENUS'
}

function listarArquivos(pasta) {
    if (!fs.existsSync(pasta)) return []

    let arquivos = []

    for (const item of fs.readdirSync(pasta, {
        withFileTypes: true
    })) {
        const caminho = path.join(pasta, item.name)

        if (item.isDirectory()) {
            arquivos.push(...listarArquivos(caminho))
        } else if (item.isFile() && item.name.endsWith('.js')) {
            arquivos.push(caminho)
        }
    }

    return arquivos
}

function obterComandos() {
    const registrados = new Map()
    const categorias = {}

    const arquivos = PASTAS.flatMap(listarArquivos)

    for (const caminho of arquivos) {
        try {
            const nome = path.basename(caminho, '.js').toLowerCase()

            if (registrados.has(nome)) continue

            delete require.cache[require.resolve(caminho)]

            const comando = require(caminho)

            if (typeof comando !== 'function') continue

            const relativo = path.relative(RAIZ, caminho)
            const partes = relativo.split(path.sep)

            const pasta = partes[1]

            const categoria = CATEGORIAS[pasta] || '📌 OUTROS'

            registrados.set(nome, true)

            if (!categorias[categoria]) {
                categorias[categoria] = []
            }

            categorias[categoria].push(nome)

            const aliases = Array.isArray(comando.aliases)
                ? comando.aliases
                : []

            for (const alias of aliases) {
                const nomeAlias = String(alias).toLowerCase().trim()

                if (nomeAlias && !registrados.has(nomeAlias)) {
                    registrados.set(nomeAlias, true)
                }
            }

        } catch (erro) {
            console.log(
                `[TOTALCMDS] Ignorado: ${path.basename(caminho)} - ${erro.message}`
            )
        }
    }

    return categorias
}

async function totalcmds(sock, mensagem) {
    const categorias = obterComandos()

    const nomesCategorias = Object.keys(categorias).sort()

    let total = 0

    let texto =
`╭━━━〔 🌸 *YUMI BOT* 〕━━━╮
┃
┃ 📊 *RELATÓRIO DE COMANDOS*
┃
┃ Prefixo: ${config.PREFIXO}
┃
┣━━━━━━━━━━━━━━━━━━`

    for (const categoria of nomesCategorias) {
        const comandos = categorias[categoria].sort()

        total += comandos.length

        texto += `\n┃\n┃ ${categoria}`
        texto += `\n┃ Quantidade: ${comandos.length}`
        texto += `\n┃`

        for (const nome of comandos) {
            texto += `\n┃ ✧ ${config.PREFIXO}${nome}`
        }

        texto += '\n┣━━━━━━━━━━━━━━━━━━'
    }

    texto +=
`
┃
┃ 📌 *TOTAL GERAL: ${total}*
┃
╰━━━━━━━━━━━━━━━━━━╯

🌸 *YUMI BOT • Lista de comandos registrados*`

    await sock.sendMessage(mensagem.key.remoteJid, {
        text: texto
    }, {
        quoted: mensagem
    })
}

totalcmds.aliases = ['totalcomandos', 'quantidadecmds']
totalcmds.descricao = 'Mostra todos os comandos registrados e suas quantidades.'
totalcmds.categoria = 'gerais'
totalcmds.permissao = 'todos'

module.exports = totalcmds
