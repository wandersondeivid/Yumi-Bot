'use strict'

const fs = require('fs')
const path = require('path')
const { spawn } = require('child_process')
const sharp = require('sharp')
const config = require('../../config')

const LIMITE_AUDIO = 64 * 1024 * 1024
const LIMITE_CAPA = 8 * 1024 * 1024
const TEMPO_CAPA = 8000
const TEMPO_PESQUISA = 30000
const TEMPO_DOWNLOAD = 180000

const PASTA_TEMP = path.join(__dirname, '../../temp/play')

function formatarTamanho(bytes) {
  return (bytes / 1024 / 1024).toFixed(2) + ' MB'
}

function campo(valor) {
  if (!valor || valor === 'NA' || valor === 'null') return ''
  return String(valor).trim()
}

function executarYtdlp(argumentos, tempoLimite = 30000) {
  return new Promise((resolve, reject) => {
    const processo = spawn('yt-dlp', argumentos, {
      stdio: ['ignore', 'pipe', 'pipe']
    })

    let saida = ''
    let erros = ''
    let finalizado = false

    const temporizador = setTimeout(() => {
      if (finalizado) return
      processo.kill('SIGKILL')
      finalizar(new Error('O yt-dlp demorou demais para responder.'))
    }, tempoLimite)

    function finalizar(erro, resultado) {
      if (finalizado) return
      finalizado = true
      clearTimeout(temporizador)

      if (erro) reject(erro)
      else resolve(resultado)
    }

    processo.stdout.on('data', dados => {
      saida += dados.toString()

      if (saida.length > 2 * 1024 * 1024) {
        processo.kill('SIGKILL')
        finalizar(new Error('Resposta do YouTube muito grande.'))
      }
    })

    processo.stderr.on('data', dados => {
      erros += dados.toString()

      if (erros.length > 1024 * 1024) {
        erros = erros.slice(-1024 * 1024)
      }
    })

    processo.on('error', erro => {
      finalizar(new Error('Não foi possível iniciar o yt-dlp: ' + erro.message))
    })

    processo.on('close', codigo => {
      if (finalizado) return

      if (codigo !== 0) {
        const mensagem = erros.trim().split('\n').filter(Boolean).pop()
        return finalizar(new Error(mensagem || 'Falha ao executar o yt-dlp.'))
      }

      finalizar(null, saida.trim())
    })
  })
}

function identificarLink(texto) {
  try {
    const url = new URL(texto)
    const dominio = url.hostname.toLowerCase()

    const permitido = [
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'music.youtube.com',
      'youtu.be',
      'www.youtu.be'
    ]

    if (!permitido.includes(dominio)) return null

    return url.toString()
  } catch {
    return null
  }
}

async function pesquisarMusica(pesquisa) {
  const link = identificarLink(pesquisa)

  const campos = [
    '%(id)s',
    '%(title)s',
    '%(duration_string)s',
    '%(channel)s',
    '%(thumbnail)s',
    '%(album)s',
    '%(artist)s',
    '%(release_year)s',
    '%(creator)s'
  ].join('\t')

  const argumentos = [
    '--no-warnings',
    '--no-playlist',
    '--skip-download',
    '--print',
    campos
  ]

  if (link) {
    argumentos.push(link)
  } else {
    argumentos.push(
      '--flat-playlist',
      'ytsearch1:' + pesquisa
    )
  }

  const resposta = await executarYtdlp(
    argumentos,
    TEMPO_PESQUISA
  )

  const linha = resposta.split('\n').find(Boolean)

  if (!linha) {
    throw new Error('Nenhuma música foi encontrada.')
  }

  const dados = linha.split('\t')

  const musica = {
    id: campo(dados[0]),
    titulo: campo(dados[1]),
    duracaoTexto: campo(dados[2]),
    canal: campo(dados[3]),
    thumbnail: campo(dados[4]),
    album: campo(dados[5]),
    artista: campo(dados[6]),
    ano: campo(dados[7]),
    compositor: campo(dados[8]),
    plataforma: 'YouTube'
  }

  if (!musica.id) {
    throw new Error('Não consegui identificar a música.')
  }

  if (!musica.thumbnail) {
    musica.thumbnail =
      `https://i.ytimg.com/vi/${musica.id}/hqdefault.jpg`
  }

  if (!musica.artista) {
    musica.artista = musica.canal
  }

  return musica
}

async function baixarAudio(musica, pasta) {
  const arquivo = path.join(pasta, 'musica.mp3')

  await executarYtdlp([
    '--no-warnings',
    '--no-progress',
    '--no-playlist',
    '--no-part',
    '-f', 'bestaudio',
    '--extract-audio',
    '--audio-format', 'mp3',
    '--audio-quality', '192K',
    '-o', path.join(pasta, 'musica.%(ext)s'),
    `https://www.youtube.com/watch?v=${musica.id}`
  ], TEMPO_DOWNLOAD)

  if (!fs.existsSync(arquivo)) {
    throw new Error('O arquivo MP3 não foi criado.')
  }

  const tamanho = fs.statSync(arquivo).size

  if (!tamanho) {
    throw new Error('O arquivo de áudio está vazio.')
  }

  if (tamanho > LIMITE_AUDIO) {
    throw new Error(
      `O áudio ultrapassa o limite de ${formatarTamanho(LIMITE_AUDIO)}.`
    )
  }

  return arquivo
}

async function baixarCapa(url) {
  if (!url || !/^https?:\/\//i.test(url)) return null

  try {
    const controlador = new AbortController()

    const temporizador = setTimeout(
      () => controlador.abort(),
      TEMPO_CAPA
    )

    try {
      const resposta = await fetch(url, {
        signal: controlador.signal
      })

      if (!resposta.ok) return null

      const tipo = resposta.headers.get('content-type') || ''
      const tamanho = Number(
        resposta.headers.get('content-length') || 0
      )

      if (!tipo.startsWith('image/')) return null
      if (tamanho > LIMITE_CAPA) return null

      const leitor = resposta.body.getReader()
      const partes = []
      let total = 0

      while (true) {
        const { done, value } = await leitor.read()
        if (done) break

        total += value.length

        if (total > LIMITE_CAPA) {
          await leitor.cancel()
          return null
        }

        partes.push(Buffer.from(value))
      }

      if (!total) return null

      return await sharp(Buffer.concat(partes))
        .jpeg({ quality: 85 })
        .toBuffer()
    } finally {
      clearTimeout(temporizador)
    }
  } catch (erro) {
    console.log('[YUMI PLAY] Capa indisponível:', erro.message)
    return null
  }
}

function criarLegenda(musica, solicitante) {
  const numero = String(solicitante || '')
    .split('@')[0]
    .split(':')[0]

  return [
    '╭━━━〔 💜 YUMI MUSIC 〕━━━╮',
    '┃',
    `┃ 🎵 Música: *${musica.titulo || 'Não informado'}*`,
    `┃ 🎤 Artista: *${musica.artista || musica.canal || 'Não informado'}*`,
    `┃ 💿 Álbum: *${musica.album || 'Não informado'}*`,
    `┃ ⏱️ Duração: *${musica.duracaoTexto || 'Não informada'}*`,
    `┃ 📅 Ano: *${musica.ano || 'Não informado'}*`,
    `┃ ✍️ Compositor: *${musica.compositor || 'Não informado'}*`,
    `┃ 🌐 Plataforma: *${musica.plataforma}*`,
    '┃',
    `┃ 👤 Pedido por: @${numero}`,
    '┃',
    '╰━━━━━━━━━━━━━━━━━━━━╯'
  ].join('\n')
}

async function reagir(sock, mensagem, emoji) {
  try {
    await sock.sendMessage(mensagem.key.remoteJid, {
      react: {
        text: emoji,
        key: mensagem.key
      }
    })
  } catch {}
}

async function play(sock, mensagem, args = []) {
  const jid = mensagem.key.remoteJid

  const pesquisa = Array.isArray(args)
    ? args.join(' ').trim()
    : String(args || '').trim()

  if (!pesquisa) {
    return sock.sendMessage(jid, {
      text: [
        '╭━━━〔 🎵 YUMI PLAY 〕━━━╮',
        '┃',
        '┃ 🎧 Informe o nome da música',
        '┃ ou envie um link do YouTube.',
        '┃',
        `┃ Exemplo: ${config.PREFIXO}play Believer`,
        '┃',
        '╰━━━━━━━━━━━━━━━━━━━━╯'
      ].join('\n')
    }, { quoted: mensagem })
  }

  let pasta = null

  await reagir(sock, mensagem, '🔎')

  await sock.sendMessage(jid, {
    text: [
      '╭━━━〔 🎶 YUMI PLAY 〕━━━╮',
      '┃',
      '┃ 🔎 Pesquisando música...',
      '┃ ⏳ Preparando o áudio!',
      '┃',
      '╰━━━━━━━━━━━━━━━━━━━━╯'
    ].join('\n')
  }, { quoted: mensagem })

  try {
    console.log('[YUMI PLAY] Pesquisa:', pesquisa)

    const musica = await pesquisarMusica(pesquisa)

    console.log('[YUMI PLAY] Encontrada:', musica.titulo)

    fs.mkdirSync(PASTA_TEMP, { recursive: true })

    pasta = fs.mkdtempSync(
      path.join(PASTA_TEMP, 'yumi-')
    )

    await reagir(sock, mensagem, '⬇️')

    // A capa é baixada ao mesmo tempo que o áudio.
    const capaPromise = baixarCapa(musica.thumbnail)

    const arquivo = await baixarAudio(musica, pasta)

    const tamanho = fs.statSync(arquivo).size

    const solicitante = mensagem.key.participant || jid
    const legenda = criarLegenda(musica, solicitante)

    console.log('[YUMI PLAY] Download concluído:', musica.titulo)
    console.log('[YUMI PLAY] Tamanho:', formatarTamanho(tamanho))

    // Aguarda a capa para enviar na ordem desejada.
    const capa = await capaPromise

    // PRIMEIRO: capa e informações.
    if (capa) {
      try {
        await sock.sendMessage(jid, {
          image: capa,
          mimetype: 'image/jpeg',
          caption: legenda,
          mentions: [solicitante]
        }, { quoted: mensagem })
      } catch (erro) {
        console.log('[YUMI PLAY] Erro ao enviar capa:', erro.message)

        await sock.sendMessage(jid, {
          text: legenda,
          mentions: [solicitante]
        }, { quoted: mensagem })
      }
    } else {
      await sock.sendMessage(jid, {
        text: legenda,
        mentions: [solicitante]
      }, { quoted: mensagem })
    }

    // SEGUNDO: áudio imediatamente depois da capa.
    await sock.sendMessage(jid, {
      audio: fs.readFileSync(arquivo),
      mimetype: 'audio/mpeg',
      fileName: 'Yumi-Bot.mp3',
      ptt: false
    }, { quoted: mensagem })

    await reagir(sock, mensagem, '🎵')

    console.log('[YUMI PLAY] Música enviada com sucesso.')

  } catch (erro) {
    console.error('[YUMI PLAY] Erro:', erro.stack || erro)

    await reagir(sock, mensagem, '❌')

    await sock.sendMessage(jid, {
      text: `❌ Não consegui baixar essa música.\n\nMotivo: ${erro.message}`
    }, { quoted: mensagem })

  } finally {
    if (pasta) {
      try {
        fs.rmSync(pasta, {
          recursive: true,
          force: true
        })
      } catch (erro) {
        console.log('[YUMI PLAY] Erro ao limpar temporários:', erro.message)
      }
    }
  }
}

play.aliases = ['play', 'p', 'musica', 'som']
play.descricao = 'Pesquisa e baixa músicas em MP3'
play.categoria = 'Mídia'
play.permissao = 'todos'

module.exports = play
