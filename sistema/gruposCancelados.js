'use strict'

const fs = require('fs')
const path = require('path')

const CAMINHO = path.join(
    __dirname,
    '../banco-de-dados/grupos-cancelados.json'
)

function carregar() {
    try {
        if (!fs.existsSync(CAMINHO)) {
            fs.writeFileSync(CAMINHO, '{}')
        }

        return JSON.parse(fs.readFileSync(CAMINHO, 'utf8'))
    } catch (erro) {
        console.log('[GRUPOS] Erro ao carregar:', erro)
        return {}
    }
}

function salvar(dados) {
    fs.writeFileSync(CAMINHO, JSON.stringify(dados, null, 4))
}

function estaCancelado(jid) {
    return carregar()[jid] === true
}

function cancelar(jid) {
    const dados = carregar()
    dados[jid] = true
    salvar(dados)
}

function ativar(jid) {
    const dados = carregar()
    delete dados[jid]
    salvar(dados)
}

function listar() {
    return Object.entries(carregar())
        .filter(([, estado]) => estado === true)
        .map(([jid]) => jid)
}

module.exports = {
    carregar,
    salvar,
    estaCancelado,
    cancelar,
    ativar,
    listar
}
