'use strict'

const fs = require('fs')
const path = require('path')
const config = require('../config')

const ARQUIVO = path.join(
    __dirname,
    '../banco-de-dados/multiprefixos.json'
)

function carregar() {
    try {
        if (!fs.existsSync(ARQUIVO)) {
            fs.writeFileSync(
                ARQUIVO,
                JSON.stringify({ prefixos: [] }, null, 4)
            )
        }

        const dados = JSON.parse(
            fs.readFileSync(ARQUIVO, 'utf8')
        )

        return {
            prefixos: Array.isArray(dados.prefixos)
                ? dados.prefixos
                : []
        }
    } catch (erro) {
        console.error('[MULTIPREFIXOS] Erro ao carregar:', erro)
        return { prefixos: [] }
    }
}

function salvar(dados) {
    fs.writeFileSync(
        ARQUIVO,
        JSON.stringify(dados, null, 4),
        'utf8'
    )
}

function obterPrefixos() {
    const principal = String(config.PREFIXO || '?')
    const dados = carregar()

    return [...new Set([
        principal,
        ...dados.prefixos.filter(
            prefixo => typeof prefixo === 'string' && prefixo
        )
    ])].sort((a, b) => b.length - a.length)
}

function adicionar(prefixo) {
    const dados = carregar()
    const principal = String(config.PREFIXO || '?')

    if (prefixo === principal) {
        return { sucesso: false, motivo: 'principal' }
    }

    if (dados.prefixos.includes(prefixo)) {
        return { sucesso: false, motivo: 'existe' }
    }

    dados.prefixos.push(prefixo)
    salvar(dados)

    return { sucesso: true }
}

function remover(prefixo) {
    const dados = carregar()
    const principal = String(config.PREFIXO || '?')

    if (prefixo === principal) {
        return { sucesso: false, motivo: 'principal' }
    }

    if (!dados.prefixos.includes(prefixo)) {
        return { sucesso: false, motivo: 'nao_existe' }
    }

    dados.prefixos = dados.prefixos.filter(
        item => item !== prefixo
    )

    salvar(dados)

    return { sucesso: true }
}

function resetar() {
    salvar({ prefixos: [] })
}

module.exports = {
    carregar,
    salvar,
    obterPrefixos,
    adicionar,
    remover,
    resetar
}
