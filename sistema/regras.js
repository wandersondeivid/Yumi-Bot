'use strict'

const fs = require('fs')
const path = require('path')

const CAMINHO = path.join(__dirname, '../banco-de-dados/regras.json')

function carregar() {
    try {
        if (!fs.existsSync(CAMINHO)) {
            fs.writeFileSync(CAMINHO, '{}')
        }

        return JSON.parse(fs.readFileSync(CAMINHO, 'utf8'))
    } catch (erro) {
        console.log('[REGRAS] Erro ao carregar:', erro)
        return {}
    }
}

function salvar(dados) {
    fs.writeFileSync(CAMINHO, JSON.stringify(dados, null, 4))
}

function consultar(jid) {
    const dados = carregar()
    return dados[jid] || null
}

function definir(jid, texto) {
    const dados = carregar()
    dados[jid] = {
        texto,
        atualizadoEm: Date.now()
    }

    salvar(dados)
}

function apagar(jid) {
    const dados = carregar()

    if (!dados[jid]) return false

    delete dados[jid]
    salvar(dados)

    return true
}

module.exports = {
    carregar,
    salvar,
    consultar,
    definir,
    apagar
}
