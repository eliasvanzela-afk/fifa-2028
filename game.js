/*
 * COPA DOS ROBÔS — Lógica de Programação
 * ----------------------------------------
 * Jogo educacional com 10 fases progressivas e contrato vrgame completo.
 */
(function () {
  "use strict";

  // Direções: 0 = Cima (Norte), 1 = Direita (Leste), 2 = Baixo (Sul), 3 = Esquerda (Oeste)
  var VETORES = [
    { dx: 0, dy: -1, rotacao: "0deg" },
    { dx: 1, dy: 0, rotacao: "90deg" },
    { dx: 0, dy: 1, rotacao: "180deg" },
    { dx: -1, dy: 0, rotacao: "270deg" },
  ];

  var ROTULOS_COMANDO = {
    FRENTE: "⬆️ Frente",
    ESQUERDA: "↩️ Esq.",
    DIREITA: "↪️ Dir.",
    CHUTAR: "👟 Chutar",
  };

  // 10 Fases com dificuldade progressiva
  var FASES = [
    {
      titulo: "Fase 1: O Passe Inicial",
      dica: "Ande até a bola, vire para o gol à direita e chute!",
      limite: 5,
      robo: { x: 1, y: 2, dir: 1 },
      bola: { x: 2, y: 2 },
      gol: { x: 4, y: 2 },
      zagueiros: [],
      goleiro: null,
    },
    {
      titulo: "Fase 2: Chute de Longe",
      dica: "O chute faz a bola viajar em linha reta até bater em algo. Pegue a bola e chute!",
      limite: 4,
      robo: { x: 0, y: 2, dir: 1 },
      bola: { x: 1, y: 2 },
      gol: { x: 4, y: 2 },
      zagueiros: [],
      goleiro: null,
    },
    {
      titulo: "Fase 3: Mudando de Direção",
      dica: "A bola está lá em cima! Vire à esquerda, pegue a bola e mire no gol.",
      limite: 6,
      robo: { x: 2, y: 3, dir: 1 },
      bola: { x: 2, y: 1 },
      gol: { x: 4, y: 1 },
      zagueiros: [],
      goleiro: null,
    },
    {
      titulo: "Fase 4: Primeiro Zagueiro",
      dica: "Cuidado com o zagueiro 🛡️! Contorne por baixo para não perder a bola.",
      limite: 8,
      robo: { x: 0, y: 2, dir: 1 },
      bola: { x: 1, y: 2 },
      gol: { x: 4, y: 2 },
      zagueiros: [{ x: 2, y: 2 }],
      goleiro: null,
    },
    {
      titulo: "Fase 5: Tabela no Meio-Campo",
      dica: "Busque a bola no canto e alinhe o robô na frente do gol.",
      limite: 8,
      robo: { x: 0, y: 0, dir: 2 },
      bola: { x: 0, y: 3 },
      gol: { x: 4, y: 3 },
      zagueiros: [{ x: 2, y: 1 }, { x: 2, y: 2 }],
      goleiro: null,
    },
    {
      titulo: "Fase 6: Driblando a Barreira",
      dica: "Dois zagueiros fecham o meio. Ache o corredor livre para chutar!",
      limite: 9,
      robo: { x: 0, y: 4, dir: 0 },
      bola: { x: 0, y: 2 },
      gol: { x: 4, y: 0 },
      zagueiros: [{ x: 2, y: 2 }, { x: 2, y: 3 }],
      goleiro: null,
    },
    {
      titulo: "Fase 7: Olho no Goleiro",
      dica: "O goleiro 🧤 defende o quadrado onde está. Chute no canto aberto do gol!",
      limite: 8,
      robo: { x: 0, y: 2, dir: 1 },
      bola: { x: 1, y: 2 },
      gol: { x: 4, y: 1 },
      zagueiros: [],
      goleiro: { x: 4, y: 2 },
    },
    {
      titulo: "Fase 8: Contra-Ataque Rápido",
      dica: "Desvie da defesa e finalize no canto livre.",
      limite: 9,
      robo: { x: 1, y: 4, dir: 0 },
      bola: { x: 1, y: 3 },
      gol: { x: 4, y: 3 },
      zagueiros: [{ x: 2, y: 3 }, { x: 3, y: 1 }],
      goleiro: { x: 4, y: 2 },
    },
    {
      titulo: "Fase 9: Labirinto Tático",
      dica: "Planeje cada giro com atenção antes de apertar Executar!",
      limite: 10,
      robo: { x: 0, y: 0, dir: 1 },
      bola: { x: 1, y: 0 },
      gol: { x: 4, y: 4 },
      zagueiros: [{ x: 2, y: 0 }, { x: 1, y: 2 }, { x: 3, y: 3 }],
      goleiro: { x: 4, y: 3 },
    },
    {
      titulo: "Fase 10: A Grande Final!",
      dica: "Último desafio! Passe pela marcação dupla e faça o gol do título.",
      limite: 11,
      robo: { x: 0, y: 2, dir: 1 },
      bola: { x: 1, y: 2 },
      gol: { x: 4, y: 0 },
      zagueiros: [{ x: 2, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }],
      goleiro: { x: 4, y: 1 },
    },
  ];

  var estado = {
    faseAtual: 0,
    pontos: 0,
    comandos: [],
    executando: false,
    faseConcluida: false,
    inicioTempo: Date.now(),
    robo: { x: 0, y: 0, dir: 1, comBola: false },
    bola: { x: 0, y: 0 },
  };

  var els = {
    textoFase: document.getElementById("texto-fase"),
    textoPontos: document.getElementById("texto-pontos"),
    botaoTema: document.getElementById("botao-tema"),
    tituloFase: document.getElementById("titulo-fase"),
    descricaoFase: document.getElementById("descricao-fase"),
    campo: document.getElementById("campo-futebol"),
    contadorComandos: document.getElementById("contador-comandos"),
    limiteComandos: document.getElementById("limite-comandos"),
    listaSequencia: document.getElementById("lista-sequencia"),
    caixaFeedback: document.getElementById("caixa-feedback"),
    botaoApagar: document.getElementById("botao-apagar-ultimo"),
    botaoExecutar: document.getElementById("botao-executar"),
    botaoLimpar: document.getElementById("botao-limpar"),
    botaoProxima: document.getElementById("botao-proxima"),
    telaFinal: document.getElementById("tela-final"),
    resumoFinal: document.getElementById("resumo-final"),
    botaoJogarNovamente: document.getElementById("botao-jogar-novamente"),
  };

  // Avisa o portal que o jogo carregou
  window.parent.postMessage({ type: "vrgame:ready" }, "*");

  // Evita que setas ou espaço rolem a página dentro do portal
  window.addEventListener("keydown", function (e) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].indexOf(e.key) !== -1) {
      e.preventDefault();
    }
  });

  function carregarFase(indice, manterComandos) {
    var fase = FASES[indice];
    estado.faseAtual = indice;
    estado.executando = false;
    estado.faseConcluida = false;
    estado.robo = {
      x: fase.robo.x,
      y: fase.robo.y,
      dir: fase.robo.dir,
      comBola: false,
    };
    estado.bola = { x: fase.bola.x, y: fase.bola.y };

    if (!manterComandos) {
      estado.comandos = [];
    }

    els.textoFase.textContent = (indice + 1) + " / " + FASES.length;
    els.textoPontos.textContent = String(estado.pontos);
    els.tituloFase.textContent = fase.titulo;
    els.descricaoFase.textContent = fase.dica;
    els.limiteComandos.textContent = String(fase.limite);
    els.caixaFeedback.classList.add("oculto");
    els.botaoProxima.classList.add("oculto");
    els.botaoExecutar.disabled = false;

    atualizarListaComandos(-1);
    desenharCampo();
  }

  function desenharCampo() {
    var fase = FASES[estado.faseAtual];
    els.campo.innerHTML = "";

    for (var y = 0; y < 5; y++) {
      for (var x = 0; x < 5; x++) {
        var celula = document.createElement("div");
        celula.className = "celula" + ((x + y) % 2 === 1 ? " escura" : "");

        var ehGol = fase.gol.x === x && fase.gol.y === y;
        if (ehGol) celula.classList.add("gol");

        // Verifica o que está nesta célula
        if (estado.robo.x === x && estado.robo.y === y) {
          var roboEl = document.createElement("span");
          roboEl.className = "peca-robo";
          roboEl.innerHTML =
            '<span class="seta-direcao" style="transform: rotate(' +
            VETORES[estado.robo.dir].rotacao +
            ')">▲</span>🤖' +
            (estado.robo.comBola ? '<span class="peca-bola-junto">⚽</span>' : "");
          celula.appendChild(roboEl);
        } else if (!estado.robo.comBola && estado.bola.x === x && estado.bola.y === y) {
          celula.textContent = "⚽";
        } else if (ehZagueiro(x, y, fase)) {
          celula.textContent = "🛡️";
        } else if (fase.goleiro && fase.goleiro.x === x && fase.goleiro.y === y) {
          celula.textContent = "🧤";
        } else if (ehGol) {
          celula.textContent = "🥅";
        }

        els.campo.appendChild(celula);
      }
    }
  }

  function ehZagueiro(x, y, fase) {
    for (var i = 0; i < fase.zagueiros.length; i++) {
      if (fase.zagueiros[i].x === x && fase.zagueiros[i].y === y) return true;
    }
    return false;
  }

  function atualizarListaComandos(indiceAtivo) {
    els.contadorComandos.textContent = String(estado.comandos.length);
    els.listaSequencia.innerHTML = "";

    if (estado.comandos.length === 0) {
      els.listaSequencia.innerHTML =
        '<span class="texto-vazio">Clique nos botões acima para montar a sequência...</span>';
      return;
    }

    estado.comandos.forEach(function (cmd, idx) {
      var tag = document.createElement("span");
      tag.className = "bloco-comando" + (idx === indiceAtivo ? " ativo" : "");
      tag.textContent = (idx + 1) + ". " + ROTULOS_COMANDO[cmd];
      els.listaSequencia.appendChild(tag);
    });
  }

  function adicionarComando(cmd) {
    if (estado.executando || estado.faseConcluida) return;
    var limite = FASES[estado.faseAtual].limite;
    if (estado.comandos.length >= limite) {
      mostrarFeedback("erro", "Limite de " + limite + " comandos atingido nesta fase!");
      return;
    }
    els.caixaFeedback.classList.add("oculto");
    estado.comandos.push(cmd);
    atualizarListaComandos(-1);
  }

  function mostrarFeedback(tipo, mensagem) {
    els.caixaFeedback.className = "caixa-feedback " + tipo;
    els.caixaFeedback.textContent = mensagem;
    els.caixaFeedback.classList.remove("oculto");
  }

  function executarSequencia() {
    if (estado.executando || estado.faseConcluida) return;
    if (estado.comandos.length === 0) {
      mostrarFeedback("erro", "Adicione pelo menos um comando antes de executar!");
      return;
    }

    // Reseta posição do robô mantendo a lista de comandos
    carregarFase(estado.faseAtual, true);
    estado.executando = true;
    els.botaoExecutar.disabled = true;

    var passo = 0;
    var fase = FASES[estado.faseAtual];

    function proximoPasso() {
      if (passo >= estado.comandos.length) {
        estado.executando = false;
        els.botaoExecutar.disabled = false;
        atualizarListaComandos(-1);
        mostrarFeedback(
          "erro",
          "Os comandos acabaram antes do gol! Adicione mais passos ou ajuste a direção."
        );
        return;
      }

      var cmd = estado.comandos[passo];
      atualizarListaComandos(passo);
      passo++;

      if (cmd === "ESQUERDA") {
        estado.robo.dir = (estado.robo.dir + 3) % 4;
        desenharCampo();
        window.setTimeout(proximoPasso, 420);
        return;
      }

      if (cmd === "DIREITA") {
        estado.robo.dir = (estado.robo.dir + 1) % 4;
        desenharCampo();
        window.setTimeout(proximoPasso, 420);
        return;
      }

      if (cmd === "FRENTE") {
        var vet = VETORES[estado.robo.dir];
        var nx = estado.robo.x + vet.dx;
        var ny = estado.robo.y + vet.dy;

        if (nx < 0 || nx >= 5 || ny < 0 || ny >= 5) {
          encerrarTentativa("erro", "Fora de campo! O robô saiu pela linha lateral.");
          return;
        }

        if (ehZagueiro(nx, ny, fase)) {
          encerrarTentativa("erro", "Desarme! O robô bateu no zagueiro 🛡️.");
          return;
        }

        if (fase.goleiro && fase.goleiro.x === nx && fase.goleiro.y === ny) {
          encerrarTentativa("erro", "O goleiro 🧤 segurou o robô! Chute de longe.");
          return;
        }

        estado.robo.x = nx;
        estado.robo.y = ny;

        if (!estado.robo.comBola && estado.bola.x === nx && estado.bola.y === ny) {
          estado.robo.comBola = true;
        }

        if (estado.robo.comBola) {
          estado.bola.x = nx;
          estado.bola.y = ny;
        }

        desenharCampo();

        // Se entrou no gol driblando com a bola
        if (estado.robo.comBola && fase.gol.x === nx && fase.gol.y === ny) {
          vencerFase();
          return;
        }

        window.setTimeout(proximoPasso, 420);
        return;
      }

      if (cmd === "CHUTAR") {
        if (!estado.robo.comBola) {
          encerrarTentativa("erro", "Chute no vazio! O robô precisa pegar a bola ⚽ primeiro.");
          return;
        }

        var vChute = VETORES[estado.robo.dir];
        var bx = estado.robo.x;
        var by = estado.robo.y;
        estado.robo.comBola = false;

        // Simula a trajetória da bola em linha reta
        while (true) {
          bx += vChute.dx;
          by += vChute.dy;

          if (bx < 0 || bx >= 5 || by < 0 || by >= 5) {
            desenharCampo();
            encerrarTentativa("erro", "Chutou para fora! Mire na direção do gol 🥅.");
            return;
          }

          estado.bola.x = bx;
          estado.bola.y = by;

          if (ehZagueiro(bx, by, fase)) {
            desenharCampo();
            encerrarTentativa("erro", "Bloqueado! O zagueiro 🛡️ interceptou o chute.");
            return;
          }

          if (fase.goleiro && fase.goleiro.x === bx && fase.goleiro.y === by) {
            desenharCampo();
            encerrarTentativa("erro", "Defesaça! O goleiro 🧤 agarrou a bola.");
            return;
          }

          if (fase.gol.x === bx && fase.gol.y === by) {
            desenharCampo();
            vencerFase();
            return;
          }
        }
      }
    }

    window.setTimeout(proximoPasso, 300);
  }

  function encerrarTentativa(tipo, msg) {
    estado.executando = false;
    els.botaoExecutar.disabled = false;
    atualizarListaComandos(-1);
    mostrarFeedback(tipo, msg);
  }

  function vencerFase() {
    estado.executando = false;
    estado.faseConcluida = true;
    estado.pontos += 10;
    els.textoPontos.textContent = String(estado.pontos);
    atualizarListaComandos(-1);

    if (estado.faseAtual + 1 >= FASES.length) {
      finalizarJogo();
    } else {
      mostrarFeedback("sucesso", "GOOOOL! Ótimo algoritmo! Clique em Próxima Fase.");
      els.botaoProxima.classList.remove("oculto");
    }
  }

  function finalizarJogo() {
    var tempoMs = Date.now() - estado.inicioTempo;
    var segundos = Math.round(tempoMs / 1000);
    els.resumoFinal.textContent =
      "Você marcou " +
      estado.pontos +
      " pontos em " +
      segundos +
      " segundos e dominou a lógica de programação!";
    els.telaFinal.classList.remove("oculto");

    // Avisa o portal que o jogo terminou
    window.parent.postMessage(
      {
        type: "vrgame:finish",
        score: estado.pontos,
        maxScore: FASES.length * 10,
        timeMs: tempoMs,
        detail: { jogo: "copa-dos-robos" },
      },
      "*"
    );
  }

  // Eventos dos botões de comando
  var botoesCmd = document.querySelectorAll(".btn-comando");
  botoesCmd.forEach(function (btn) {
    btn.addEventListener("click", function () {
      adicionarComando(btn.getAttribute("data-comando"));
    });
  });

  els.botaoApagar.addEventListener("click", function () {
    if (estado.executando || estado.faseConcluida) return;
    estado.comandos.pop();
    atualizarListaComandos(-1);
  });

  els.botaoExecutar.addEventListener("click", executarSequencia);
  els.botaoLimpar.addEventListener("click", function () {
    carregarFase(estado.faseAtual, false);
  });

  els.botaoProxima.addEventListener("click", function () {
    carregarFase(estado.faseAtual + 1, false);
  });

  els.botaoJogarNovamente.addEventListener("click", function () {
    estado.pontos = 0;
    estado.inicioTempo = Date.now();
    els.telaFinal.classList.add("oculto");
    carregarFase(0, false);
  });

  // Gerenciamento de Tema Claro / Escuro
  function aplicarTema(tema) {
    if (tema === "dark" || tema === "light") {
      document.documentElement.dataset.theme = tema;
    }
  }

  els.botaoTema.addEventListener("click", function () {
    var atual = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    aplicarTema(atual);
  });

  window.addEventListener("message", function (event) {
    if (!event.data) return;
    if (event.data.type === "vrgame:theme") aplicarTema(event.data.theme);
    if (event.data.type === "vrgame:fullscreen") {
      document.documentElement.classList.toggle("is-fullscreen", Boolean(event.data.fullscreen));
    }
  });

  var lastHeight = 0;
  function reportHeight() {
    var height = Math.ceil(document.body.getBoundingClientRect().height);
    if (Math.abs(height - lastHeight) < 4) return;
    lastHeight = height;
    window.parent.postMessage({ type: "vrgame:resize", height: height }, "*");
  }

  window.addEventListener("resize", reportHeight);
  if ("ResizeObserver" in window) {
    new ResizeObserver(reportHeight).observe(document.body);
  }

  // Inicia o jogo na Fase 1
  aplicarTema(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  carregarFase(0, false);
  window.requestAnimationFrame(reportHeight);
})();