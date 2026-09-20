import React, { useEffect } from 'react';

export default function PandoraBox() {
  useEffect(() => {
    // Initialize interactive elements after component mounts
    const root = document.getElementById("pandora-diniz-v3");
    if (!root) return;

    try {
      const open = root.querySelector("#openPandora");
      const bubbleText = root.querySelector("#bubbleText");
      const sub = root.querySelector("#pdSub");
      const btnTheme = root.querySelector("#btnTheme");
      const btnAudio = root.querySelector("#btnAudio");
      const btnScore = root.querySelector("#btnScore");
      const btnReset = root.querySelector("#btnReset");
      const qResult = root.querySelector("#qResult");

      const scene = {
        closed: "A caixa está fechada… e isso já é uma tentação.",
        open: "A tampa levanta… o mundo respira risco… e a esperança acende azul no fundo."
      };

      function syncScene() {
        if (!bubbleText || !sub) return;
        bubbleText.textContent = open.checked ? scene.open : scene.closed;
        sub.textContent = open.checked
          ? "A caixa abriu: males escapam… mas a esperança fica, insistente, no fundo."
          : "Um presente em forma de mito: curiosidade, destino e a esperança como última chama.";
      }

      if (open) {
        open.addEventListener("change", syncScene);
        syncScene();
      }

      // Partículas quando abre
      const stage = root.querySelector(".pd-stage");
      const sparkInterval = setInterval(() => {
        if (!open || !open.checked || !stage) return;
        const s = document.createElement("span");
        s.style.position = "absolute";
        s.style.left = (38 + Math.random() * 62) + "%";
        s.style.top = (52 + Math.random() * 26) + "%";
        s.style.width = "7px";
        s.style.height = "7px";
        s.style.borderRadius = "999px";
        s.style.pointerEvents = "none";
        s.style.background = "radial-gradient(circle, rgba(255,255,255,.55), transparent 70%)";
        s.style.opacity = ".92";
        s.style.filter = "blur(.2px)";
        s.style.transform = "translateY(0px)";
        s.style.transition = "all 900ms ease";
        stage.appendChild(s);
        requestAnimationFrame(() => {
          s.style.opacity = "0";
          s.style.transform = "translateY(-70px) scale(1.7)";
        });
        setTimeout(() => s.remove(), 950);
      }, 240);

      // Tema
      if (btnTheme) {
        btnTheme.addEventListener("click", () => {
          const isLight = root.classList.toggle("light");
          btnTheme.setAttribute("aria-pressed", String(isLight));
        });
      }

      // Áudio
      let audioOn = false;
      let ctx, master, osc1, osc2, noise, filter, lfo, lfoGain;

      function makeNoiseBuffer(ac) {
        const bufferSize = ac.sampleRate * 2;
        const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.15;
        }
        return buffer;
      }

      function startAmbient() {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain();
        master.gain.value = 0.0;
        master.connect(ctx.destination);

        osc1 = ctx.createOscillator();
        osc1.type = "sine";
        osc1.frequency.value = 196;
        osc2 = ctx.createOscillator();
        osc2.type = "triangle";
        osc2.frequency.value = 261.63;

        const g1 = ctx.createGain();
        g1.gain.value = 0.10;
        const g2 = ctx.createGain();
        g2.gain.value = 0.06;

        noise = ctx.createBufferSource();
        noise.buffer = makeNoiseBuffer(ctx);
        noise.loop = true;

        filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 700;
        filter.Q.value = 0.8;

        const noiseGain = ctx.createGain();
        noiseGain.gain.value = 0.10;

        lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.value = 0.08;
        lfoGain = ctx.createGain();
        lfoGain.gain.value = 140;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        osc1.connect(g1);
        osc2.connect(g2);
        g1.connect(master);
        g2.connect(master);
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(master);

        osc1.start();
        osc2.start();
        noise.start();
        lfo.start();

        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(0.0, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.2);
      }

      function stopAmbient() {
        if (!ctx) return;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.6);
        setTimeout(() => {
          try {
            osc1.stop();
            osc2.stop();
            noise.stop();
            lfo.stop();
          } catch (e) { }
          try {
            ctx.close();
          } catch (e) { }
          ctx = null;
        }, 650);
      }

      if (btnAudio) {
        btnAudio.addEventListener("click", () => {
          audioOn = !audioOn;
          btnAudio.setAttribute("aria-pressed", String(audioOn));
          btnAudio.textContent = audioOn ? "🎧 Trilha: ON" : "🎧 Trilha: OFF";
          if (audioOn) {
            startAmbient();
          } else {
            stopAmbient();
          }
        });
      }

      // Quiz
      const answers = { q1: "b", q2: "a", q3: "a" };

      function getVal(name) {
        const el = root.querySelector(`input[name="${name}"]:checked`);
        return el ? el.value : null;
      }

      function score() {
        if (!qResult) return;
        let total = 0;
        let filled = 0;
        for (const q of ["q1", "q2", "q3"]) {
          const v = getVal(q);
          if (v) {
            filled++;
            if (v === answers[q]) total++;
          }
        }

        if (filled < 3) {
          qResult.textContent = "Faltou responder alguma. A caixa abriu, mas seu quiz ainda não. 😄";
          return;
        }

        const msg =
          total === 3 ? "Você acertou TUDO. Prometeu aprova. Zeus… nem tanto. 😈" :
            total === 2 ? "Mandou bem: 2/3. Você já está filosofando perigosamente." :
              total === 1 ? "1/3. Tá ótimo — filosofia começa quando a gente erra com coragem." :
                "0/3. Perfeito! Agora você tem motivo pra abrir a caixa de novo e reler. 😄";

        qResult.innerHTML = `<strong>Resultado:</strong> ${total}/3 — ${msg}`;
      }

      function resetQuiz() {
        if (!qResult) return;
        root.querySelectorAll('.pd-quiz input[type="radio"]').forEach(r => r.checked = false);
        qResult.textContent = 'Responda e clique em "Ver resultado".';
      }

      if (btnScore) btnScore.addEventListener("click", score);
      if (btnReset) btnReset.addEventListener("click", resetQuiz);

      return () => {
        clearInterval(sparkInterval);
      };
    } catch (e) {
      console.log('Pandora initialization error:', e);
    }
  }, []);

  return (
    <section className="pd-wrap" id="pandora-diniz-v3" aria-label="Mito de Pandora — versão de Diniz">
      <div className="pd-card">
        <header className="pd-header">
          <div className="pd-badge">Filosofia • presente • narrativa viva</div>
          <h1 className="pd-title">A Caixa de Pandora</h1>
          <p className="pd-sub" id="pdSub">
            Um presente em forma de mito: curiosidade, destino e a esperança como última chama.
          </p>
          <div className="pd-toolbar">
            <button className="pd-tbtn" id="btnTheme" type="button" aria-pressed="false" title="Alternar tema">
              🌗 Tema
            </button>
            <button className="pd-tbtn" id="btnAudio" type="button" aria-pressed="false" title="Trilha ambiente (gerada no navegador)">
              🎧 Trilha: OFF
            </button>
            <span className="pd-mini">
              Dica: abre/fecha a caixa e depois tenta o quiz 😈
            </span>
          </div>
        </header>

        <div className="pd-stage" role="img" aria-label="Cena ilustrada: Zeus, Prometeu, Epimeteu, Pandora e a Caixa">
          <div className="pd-stars"></div>
          <div className="pd-mist"></div>
          <div className="pd-cloud c1"></div>
          <div className="pd-cloud c2"></div>
          <div className="pd-pillars">
            <span></span><span></span><span></span>
          </div>

          <div className="pd-figures">
            <figure className="pd-figure zeus" title="Zeus">
              <svg viewBox="0 0 140 220" className="pd-svg" aria-hidden="true">
                <defs>
                  <linearGradient id="zg3" x1="0" x2="1">
                    <stop offset="0" stopColor="rgba(215,181,109,.60)" />
                    <stop offset="1" stopColor="rgba(120,160,255,.35)" />
                  </linearGradient>
                </defs>
                <path d="M40 78 C35 120,30 160,28 210 L112 210 C112 160,110 110,100 78 C85 95,55 95,40 78 Z" fill="url(#zg3)" opacity=".82" />
                <path d="M60 78 C60 60,80 60,80 78 L86 120 C88 140,52 140,54 120 Z" fill="rgba(233,238,252,.86)" />
                <circle cx="70" cy="44" r="22" fill="rgba(233,238,252,.94)" />
                <path d="M52 55 C58 85,82 85,88 55 C86 92,54 92,52 55 Z" fill="rgba(233,238,252,.72)" />
                <path d="M48 34 C60 24,80 24,92 34" fill="none" stroke="rgba(215,181,109,.95)" strokeWidth="6" strokeLinecap="round" />
                <path className="bolt" d="M112 92 L126 92 L118 112 L132 112 L110 150 L120 122 L106 122 Z" fill="rgba(255,255,255,.78)" opacity=".95" />
              </svg>
              <figcaption>Zeus</figcaption>
            </figure>

            <figure className="pd-figure prometeu" title="Prometeu">
              <svg viewBox="0 0 140 220" className="pd-svg" aria-hidden="true">
                <defs>
                  <linearGradient id="pg3" x1="0" x2="1">
                    <stop offset="0" stopColor="rgba(255,255,255,.18)" />
                    <stop offset="1" stopColor="rgba(215,181,109,.32)" />
                  </linearGradient>
                </defs>
                <path d="M42 86 C36 130,34 165,34 210 L106 210 C106 170,104 128,98 86 C85 102,55 102,42 86 Z" fill="url(#pg3)" opacity=".98" />
                <path d="M58 86 C58 68,82 68,82 86 L88 130 C90 150,50 150,52 130 Z" fill="rgba(233,238,252,.88)" />
                <circle cx="70" cy="48" r="20" fill="rgba(233,238,252,.94)" />
                <path d="M52 46 C58 24,84 24,90 46 C86 34,54 34,52 46 Z" fill="rgba(185,196,230,.55)" />
                <path className="flame" d="M110 118 C100 104,108 92,98 80 C106 88,94 104,108 114 C114 120,114 132,104 140 C118 136,122 124,110 118 Z" fill="rgba(215,181,109,.95)" opacity=".95" />
                <circle cx="104" cy="130" r="10" fill="rgba(255,255,255,.22)" />
              </svg>
              <figcaption>Prometeu</figcaption>
            </figure>

            <figure className="pd-figure epimeteu" title="Epimeteu">
              <svg viewBox="0 0 140 220" className="pd-svg" aria-hidden="true">
                <defs>
                  <linearGradient id="eg3" x1="0" x2="1">
                    <stop offset="0" stopColor="rgba(120,160,255,.25)" />
                    <stop offset="1" stopColor="rgba(255,255,255,.14)" />
                  </linearGradient>
                </defs>
                <path d="M44 88 C38 128,36 165,36 210 L104 210 C104 170,102 128,96 88 C84 104,56 104,44 88 Z" fill="url(#eg3)" opacity=".98" />
                <circle cx="70" cy="48" r="20" fill="rgba(233,238,252,.94)" />
                <path d="M62 55 C68 62,72 62,78 55" fill="none" stroke="rgba(233,238,252,.68)" strokeWidth="3" strokeLinecap="round" />
                <circle cx="62" cy="46" r="2.2" fill="rgba(15,22,38,.72)" />
                <circle cx="78" cy="46" r="2.2" fill="rgba(15,22,38,.72)" />
              </svg>
              <figcaption>Epimeteu</figcaption>
            </figure>

            <figure className="pd-figure pandora" title="Pandora">
              <svg viewBox="0 0 140 220" className="pd-svg" aria-hidden="true">
                <defs>
                  <linearGradient id="dg3" x1="0" x2="1">
                    <stop offset="0" stopColor="rgba(255,255,255,.20)" />
                    <stop offset="1" stopColor="rgba(215,181,109,.36)" />
                  </linearGradient>
                </defs>
                <path d="M48 82 C44 112,40 160,40 210 L100 210 C100 160,96 112,92 82 C82 98,58 98,48 82 Z" fill="url(#dg3)" opacity=".99" />
                <circle cx="70" cy="46" r="18" fill="rgba(233,238,252,.96)" />
                <path d="M52 50 C54 22,86 22,88 50 C82 36,58 36,52 50 Z" fill="rgba(215,181,109,.56)" />
                <circle cx="64" cy="46" r="2.1" fill="rgba(120,160,255,.90)" />
                <circle cx="76" cy="46" r="2.1" fill="rgba(120,160,255,.90)" />
                <path d="M66 55 C70 58,70 58,74 55" fill="none" stroke="rgba(233,238,252,.70)" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
              <figcaption>Pandora</figcaption>
            </figure>

            <figure className="pd-box" title="A Caixa">
              <div className="box" id="box">
                <div className="lid"></div>
                <div className="body"></div>
                <span className="wisp w1"></span>
                <span className="wisp w2"></span>
                <span className="wisp w3"></span>
                <span className="wisp w4"></span>
                <span className="hope"></span>
              </div>
              <figcaption>O Presente</figcaption>
            </figure>
          </div>

          <div className="pd-toggle">
            <input type="checkbox" id="openPandora" />
            <label htmlFor="openPandora" className="pd-btn" id="btnOpen">
              Abrir a caixa (com cuidado 😈)
            </label>
            <span className="pd-tip" id="pdTip">
              (Filosofia não quebra, mas dá umas sacudidas.)
            </span>
          </div>

          <div className="pd-bubble" id="bubble">
            <span className="tag">Cena</span>
            <span id="bubbleText">A caixa está fechada… e isso já é uma tentação.</span>
          </div>
        </div>

        <div className="pd-divider"></div>

        <article className="pd-text">
          <p className="pd-lead">
            Existiam os deuses <strong>Epimeteu</strong> e <strong>Prometeu</strong> no Olimpo com <strong>Zeus</strong>,
            o todo-poderoso e "pai" cuidando de tudo. Prometeu olhava a Terra e ficou curioso: começou a construir
            homens de barro e colocou na Terra. Epimeteu construiu os animais e colocou na Terra também.
          </p>

          <details className="pd-ch" open>
            <summary>Capítulo 1 — O fogo e a desobediência</summary>
            <div className="pd-body">
              <p>
                Eles ficaram felizes de ver como ficou bacana a Terra povoada. Mas Prometeu achou que colocar
                o fogo na Terra seria uma boa ideia. Zeus proibiu permanentemente… mas filho, você sabe como é, né?
              </p>
              <p>
                Prometeu aproveitou que Zeus dormiu, roubou o fogo e deu ao homem. Foi uma festa danada:
                o homem começou a construir fogueiras, assar comida e se aquecer.
              </p>
            </div>
          </details>

          <details className="pd-ch">
            <summary>Capítulo 2 — A vingança de Zeus</summary>
            <div className="pd-body">
              <p>
                Zeus, sabendo disso, ficou louco de raiva. Mandou construir uma mulher linda, perfeita,
                que se chamou <strong>Pandora</strong>. Colocou todos os males do mundo dentro de uma caixa
                (na sua versão: "bocceta"/caixa, pra ficar mais malicioso) e mandou que ela nunca abrisse.
              </p>
              <p>
                E pediu que ela entregasse para Epimeteu — que Zeus sabia ser mais "asanhado".
                Prometeu e Epimeteu na Terra ficavam esperando qual seria a vingança.
              </p>
            </div>
          </details>

          <details className="pd-ch">
            <summary>Capítulo 3 — Pandora chega… e Epimeteu perde o juízo</summary>
            <div className="pd-body">
              <p>
                Pandora chegou na Terra e deixou Epimeteu de boca aberta. Ele nunca tinha visto nada igual:
                beleza cor de pêssego, corpo perfeito e linda demais.
              </p>
              <p>
                Levou ela para o quarto e disse que iria casar com ela no dia seguinte.
                Pediu para ela ficar ali e guardar a caixa, que ele olharia no dia seguinte.
              </p>
            </div>
          </details>

          <details className="pd-ch">
            <summary>Capítulo 4 — A abertura, os males e a Esperança</summary>
            <div className="pd-body">
              <p>
                Pandora, curiosa, resolveu dar só uma olhadinha. Quando abriu, saiu a Morte,
                veio coisa feia, gorda, gigante… saiu tudo de ruim.
              </p>
              <p className="pd-quote">
                Quando ela conseguiu finalmente fechar, notou uns olhinhos azuis e lindos no fundo:
                era a <strong>Esperança</strong>. Assim, a única coisa que nos restou foi a esperança —
                o que nos move até hoje lutando é a esperança.
              </p>
            </div>
          </details>

          <details className="pd-ch">
            <summary>Epílogo — O castigo de Prometeu e Hércules</summary>
            <div className="pd-body">
              <p>
                Depois disso Prometeu foi acorrentado em uma pedra e vinha uma águia comer seu fígado todo dia,
                que regenerava… e o sofrimento recomeçava.
              </p>
              <p>
                Ficou assim até Hércules o soltar, em sua volta ao mundo, no famoso ciclo dos doze trabalhos.
              </p>
            </div>
          </details>

          <p className="pd-footerline">
            Moral "humanista": conhecer custa caro — mas a esperança é o combustível que impede o mundo de apagar.
          </p>
        </article>

        <div className="pd-divider"></div>

        <section className="pd-quiz" aria-label="Mini-quiz filosófico">
          <h2 className="pd-qtitle">Mini-quiz rápido (pra fisgar o cérebro)</h2>
          <p className="pd-qsub">Escolhe e vê o resultado. Aqui não tem prova: tem provocação. 😉</p>

          <div className="qcard">
            <div className="qrow">
              <div className="q">
                <div className="qnum">1</div>
                <div>
                  <div className="qtext">No fundo da caixa, o que ficou?</div>
                  <div className="qopts" role="radiogroup" aria-label="Pergunta 1">
                    <label className="opt"><input type="radio" name="q1" value="a" /> Um mapa do Olimpo</label>
                    <label className="opt"><input type="radio" name="q1" value="b" /> A esperança</label>
                    <label className="opt"><input type="radio" name="q1" value="c" /> Um pedido de desculpas do Zeus</label>
                  </div>
                </div>
              </div>

              <div className="q">
                <div className="qnum">2</div>
                <div>
                  <div className="qtext">O fogo simboliza principalmente…</div>
                  <div className="qopts" role="radiogroup" aria-label="Pergunta 2">
                    <label className="opt"><input type="radio" name="q2" value="a" /> Cultura e técnica (civilização)</label>
                    <label className="opt"><input type="radio" name="q2" value="b" /> Apenas calor no inverno</label>
                    <label className="opt"><input type="radio" name="q2" value="c" /> Um enfeite de festa</label>
                  </div>
                </div>
              </div>

              <div className="q">
                <div className="qnum">3</div>
                <div>
                  <div className="qtext">A "caixa" representa o quê, filosoficamente?</div>
                  <div className="qopts" role="radiogroup" aria-label="Pergunta 3">
                    <label className="opt"><input type="radio" name="q3" value="a" /> Um ponto sem volta (conhecimento/curiosidade)</label>
                    <label className="opt"><input type="radio" name="q3" value="b" /> Um cofre de tesouro</label>
                    <label className="opt"><input type="radio" name="q3" value="c" /> Um objeto sem significado</label>
                  </div>
                </div>
              </div>
            </div>

            <div className="qactions">
              <button className="pd-tbtn big" id="btnScore" type="button">Ver resultado</button>
              <button className="pd-tbtn big ghost" id="btnReset" type="button">Zerar</button>
              <span className="qhint" id="qHint">Dica: se errar, você está vivendo o mito. 😄</span>
            </div>

            <div className="qresult" id="qResult" aria-live="polite">
              Responda e clique em "Ver resultado".
            </div>
          </div>
        </section>

        <footer className="pd-foot">
          <div className="pd-stamp">✦ Presente filosófico (não-comercial)</div>
          <p className="pd-note">
            Se isso te deu vontade de conversar sobre vida, escolhas e destino… então a caixa cumpriu o papel dela.
          </p>
        </footer>
      </div>

      <style>{`
        .pd-wrap{--bg:#0b0f1a;--card:#0f1626;--ink:#e9eefc;--muted:#b9c4e6;--gold:#d7b56d;--blue:#78a0ff;--line:rgba(215,181,109,.22);--glass:rgba(255,255,255,.05);--shadow: 0 22px 70px rgba(0,0,0,.55);font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif;color: var(--ink);padding: clamp(14px, 2.6vw, 26px);border-radius: 18px;background:radial-gradient(900px 380px at 20% 0%, rgba(215,181,109,.14), transparent 60%),radial-gradient(800px 520px at 100% 30%, rgba(120,160,255,.14), transparent 55%),linear-gradient(180deg, rgba(255,255,255,.02), rgba(0,0,0,.18));}
        .pd-wrap.light{--bg:#f7f5ef;--card:#ffffff;--ink:#141a2a;--muted:#3b4a74;--gold:#b08b3a;--blue:#2f64ff;--line:rgba(176,139,58,.25);--glass:rgba(20,26,42,.04);--shadow: 0 22px 60px rgba(20,26,42,.15);background:radial-gradient(900px 380px at 20% 0%, rgba(176,139,58,.14), transparent 60%),radial-gradient(800px 520px at 100% 30%, rgba(47,100,255,.10), transparent 55%),linear-gradient(180deg, rgba(255,255,255,.65), rgba(0,0,0,.03));}
        .pd-card{border-radius: 18px;overflow:hidden;border: 1px solid rgba(255,255,255,.08);box-shadow: var(--shadow);background: linear-gradient(180deg, rgba(255,255,255,.04), rgba(255,255,255,.02));}
        .pd-wrap.light .pd-card{border-color: rgba(20,26,42,.08);background: linear-gradient(180deg, rgba(255,255,255,.98), rgba(255,255,255,.92));}
        .pd-header{padding: 26px 26px 14px 26px;}
        .pd-badge{display:inline-block;font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;font-size: 12px;letter-spacing: .14em;text-transform: uppercase;color: var(--gold);background: rgba(215,181,109,.10);border: 1px solid rgba(215,181,109,.25);padding: 8px 10px;border-radius: 999px;margin-bottom: 10px;}
        .pd-wrap.light .pd-badge{background: rgba(176,139,58,.10);border-color: rgba(176,139,58,.25);}
        .pd-title{margin: 6px 0 8px 0;font-size: clamp(28px, 3.4vw, 44px);line-height: 1.06;letter-spacing: .02em;}
        .pd-sub{margin: 0;color: var(--muted);font-size: clamp(14px, 1.5vw, 18px);line-height: 1.65;max-width: 80ch;}
        .pd-toolbar{margin-top: 14px;display:flex;gap: 10px;flex-wrap: wrap;align-items:center;}
        .pd-mini{color: var(--muted);font-size: 13px;}
        .pd-tbtn{appearance:none;border: 1px solid rgba(215,181,109,.36);background: rgba(215,181,109,.14);color: var(--ink);padding: 10px 12px;border-radius: 12px;cursor: pointer;font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;font-weight: 750;letter-spacing:.01em;transition: transform .08s ease, background .18s ease, border-color .18s ease, opacity .18s ease;}
        .pd-tbtn:hover{transform: translateY(-1px); background: rgba(215,181,109,.18); border-color: rgba(215,181,109,.60);}
        .pd-tbtn:active{transform: translateY(0px) scale(.99);}
        .pd-tbtn.ghost{background: rgba(255,255,255,.06);border-color: rgba(255,255,255,.12);color: var(--muted);}
        .pd-wrap.light .pd-tbtn.ghost{background: rgba(20,26,42,.04);border-color: rgba(20,26,42,.12);}
        .pd-tbtn.big{padding: 12px 14px;}
        .pd-divider{height:1px;background: linear-gradient(90deg, transparent, var(--line), transparent);margin: 0 18px;}
        .pd-stage{position: relative;margin: 14px 18px 12px 18px;border-radius: 18px;border: 1px solid rgba(255,255,255,.10);background:radial-gradient(700px 260px at 35% 10%, rgba(215,181,109,.14), transparent 65%),radial-gradient(650px 320px at 85% 30%, rgba(120,160,255,.10), transparent 60%),linear-gradient(180deg, rgba(255,255,255,.03), rgba(0,0,0,.10));overflow:hidden;padding: 18px 14px 16px 14px;min-height: 380px;}
        .pd-wrap.light .pd-stage{border-color: rgba(20,26,42,.10);background:radial-gradient(700px 260px at 35% 10%, rgba(176,139,58,.12), transparent 65%),radial-gradient(650px 320px at 85% 30%, rgba(47,100,255,.08), transparent 60%),linear-gradient(180deg, rgba(255,255,255,.75), rgba(0,0,0,.02));}
        .pd-stars{position:absolute; inset:0;background:radial-gradient(circle at 20% 30%, rgba(255,255,255,.12) 0 1px, transparent 2px),radial-gradient(circle at 35% 18%, rgba(255,255,255,.10) 0 1px, transparent 2px),radial-gradient(circle at 60% 22%, rgba(255,255,255,.08) 0 1px, transparent 2px),radial-gradient(circle at 78% 28%, rgba(255,255,255,.10) 0 1px, transparent 2px),radial-gradient(circle at 88% 16%, rgba(255,255,255,.08) 0 1px, transparent 2px);opacity:.6;pointer-events:none;animation: twinkle 4.8s ease-in-out infinite alternate;}
        @keyframes twinkle{from{opacity:.45} to{opacity:.75}}
        .pd-mist{position:absolute; inset:-50px;background:radial-gradient(240px 140px at 28% 35%, rgba(215,181,109,.18), transparent 70%),radial-gradient(260px 160px at 70% 58%, rgba(120,160,255,.12), transparent 72%),radial-gradient(220px 140px at 55% 20%, rgba(255,255,255,.08), transparent 70%);filter: blur(12px);opacity: .55;transform: translateY(8px);pointer-events:none;animation: mist 7.5s ease-in-out infinite alternate;}
        @keyframes mist{from{opacity:.35; transform: translateY(10px)}to{opacity:.65; transform: translateY(0px)}}
        .pd-cloud{position:absolute;width: 220px; height: 90px;border-radius: 999px;background: radial-gradient(closest-side, rgba(255,255,255,.10), transparent 70%);filter: blur(2px);opacity:.65;pointer-events:none;}
        .pd-cloud.c1{top: 10px; left: -40px; animation: drift 14s linear infinite;}
        .pd-cloud.c2{top: 42px; right: -60px; animation: drift2 18s linear infinite; opacity:.5;}
        @keyframes drift{from{transform:translateX(0)} to{transform:translateX(520px)}}
        @keyframes drift2{from{transform:translateX(0)} to{transform:translateX(-560px)}}
        .pd-pillars{position:absolute; inset:auto 0 0 0;display:flex; gap: 14px;justify-content:center;padding: 0 10px 8px 10px;opacity:.45;pointer-events:none;}
        .pd-pillars span{width: 44px; height: 190px;border-radius: 16px;background: linear-gradient(180deg, rgba(215,181,109,.16), rgba(255,255,255,.04));border: 1px solid rgba(215,181,109,.16);box-shadow: inset 0 0 0 1px rgba(255,255,255,.06);}
        .pd-figures{position:relative;display:grid;grid-template-columns: repeat(5, minmax(120px, 1fr));gap: 12px;align-items:end;z-index:2;}
        .pd-figure, .pd-box{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px;user-select:none;}
        .pd-svg{width: 120px;height: auto;filter: drop-shadow(0 16px 26px rgba(0,0,0,.35));transform-origin: 50% 100%;animation: floaty 5.2s ease-in-out infinite;}
        @keyframes floaty{0%,100%{transform: translateY(0px)} 50%{transform: translateY(-6px)}}
        .zeus .pd-svg{animation-duration: 6.4s;}
        .prometeu .pd-svg{animation-duration: 5.0s;}
        .epimeteu .pd-svg{animation-duration: 4.6s;}
        .pandora .pd-svg{animation-duration: 5.6s;}
        .bolt{animation: bolt 1.6s ease-in-out infinite; transform-origin: 90% 50%;}
        @keyframes bolt{0%,100%{opacity:.75} 50%{opacity:1}}
        .flame{animation: flame 1.1s ease-in-out infinite; transform-origin: 80% 70%;}
        @keyframes flame{0%,100%{transform:scale(1)} 50%{transform:scale(1.06)}}
        .pd-figure figcaption, .pd-box figcaption{font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;font-size: 12px;letter-spacing:.08em;text-transform: uppercase;color: rgba(233,238,252,.75);}
        .pd-wrap.light .pd-figure figcaption,.pd-wrap.light .pd-box figcaption{color: rgba(20,26,42,.65);}
        .pd-box .box{width: 120px; height: 120px;position: relative;transform-origin: 50% 90%;filter: drop-shadow(0 18px 34px rgba(0,0,0,.45));}
        .pd-box .body{position:absolute; left: 14px; right: 14px; bottom: 8px; height: 64px;border-radius: 14px;background: linear-gradient(180deg, rgba(215,181,109,.28), rgba(255,255,255,.06));border: 1px solid rgba(215,181,109,.26);box-shadow: inset 0 0 0 1px rgba(255,255,255,.06);}
        .pd-box .lid{position:absolute; left: 10px; right: 10px; bottom: 60px; height: 20px;border-radius: 12px;background: linear-gradient(180deg, rgba(255,255,255,.10), rgba(215,181,109,.22));border: 1px solid rgba(215,181,109,.22);transform-origin: 18% 100%;transition: transform .55s ease;}
        .wisp{position:absolute;width: 14px; height: 14px;border-radius: 999px;background: radial-gradient(circle, rgba(255,255,255,.22), transparent 70%);opacity: 0;transform: translate(60px, 66px) scale(.7);filter: blur(1px);transition: opacity .35s ease;pointer-events:none;}
        .hope{position:absolute;width: 16px; height: 16px;left: 52px; top: 74px;border-radius: 999px;background: radial-gradient(circle, rgba(120,160,255,.95), rgba(120,160,255,.15) 55%, transparent 70%);opacity: .7;animation: pulse 1.9s ease-in-out infinite;pointer-events:none;}
        @keyframes pulse{0%,100%{transform:scale(.95)} 50%{transform:scale(1.15)}}
        .pd-toggle{display:flex;align-items:center;gap: 12px;flex-wrap: wrap;margin-top: 12px;z-index:3;position: relative;}
        .pd-toggle input{position:absolute; opacity:0; pointer-events:none;}
        .pd-btn{display:inline-flex;align-items:center;justify-content:center;font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;font-weight: 800;letter-spacing:.01em;padding: 10px 14px;border-radius: 12px;cursor:pointer;border: 1px solid rgba(215,181,109,.36);background: rgba(215,181,109,.14);color: var(--ink);transition: transform .08s ease, background .18s ease, border-color .18s ease;}
        .pd-btn:hover{transform: translateY(-1px); background: rgba(215,181,109,.18); border-color: rgba(215,181,109,.60);}
        .pd-btn:active{transform: translateY(0px) scale(.99);}
        .pd-tip{color: var(--muted); font-size: 13px;}
        .pd-stage:has(#openPandora:checked) .pd-box .lid{transform: rotate(-22deg) translateY(-4px);}
        .pd-stage:has(#openPandora:checked) .pd-box .wisp{opacity: .95;animation: wisp 1.6s ease-in-out infinite;}
        .pd-stage:has(#openPandora:checked) .pd-box .hope{opacity: 1;filter: drop-shadow(0 0 12px rgba(120,160,255,.35));}
        .pd-stage:has(#openPandora:checked) .pd-mist{opacity: .85;filter: blur(14px);}
        .pd-stage:has(#openPandora:checked) .pd-btn{background: rgba(120,160,255,.12);border-color: rgba(120,160,255,.38);}
        @keyframes wisp{0%{transform: translate(60px, 66px) scale(.7); opacity:.0}20%{opacity:.85}100%{transform: translate(60px, 6px) scale(1.35); opacity:0}}
        .w1{animation-delay: 0s; left: 40px; top: 74px;}
        .w2{animation-delay: .25s; left: 58px; top: 74px;}
        .w3{animation-delay: .45s; left: 50px; top: 74px;}
        .w4{animation-delay: .65s; left: 66px; top: 74px;}
        .pd-bubble{position:absolute;left: 14px;bottom: 16px;max-width: 520px;border-radius: 16px;padding: 12px 12px;border: 1px solid rgba(255,255,255,.10);background: rgba(0,0,0,.20);color: rgba(233,238,252,.92);z-index: 4;backdrop-filter: blur(8px);display:flex;gap: 10px;align-items:flex-start;}
        .pd-wrap.light .pd-bubble{background: rgba(255,255,255,.70);border-color: rgba(20,26,42,.10);color: rgba(20,26,42,.86);}
        .pd-bubble .tag{display:inline-flex;align-items:center;justify-content:center;padding: 6px 10px;border-radius: 999px;border: 1px solid rgba(255,255,255,.12);background: rgba(255,255,255,.06);color: var(--muted);font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;font-size: 12px;letter-spacing:.08em;text-transform: uppercase;white-space: nowrap;}
        .pd-text{padding: 16px 26px 18px 26px;line-height: 1.78;font-size: 16px;color: rgba(233,238,252,.92);}
        .pd-wrap.light .pd-text{color: rgba(20,26,42,.90);}
        .pd-lead{margin-top: 6px;}
        details.pd-ch{border: 1px solid rgba(255,255,255,.08);border-radius: 14px;background: rgba(255,255,255,.03);overflow:hidden;margin: 10px 0;}
        .pd-wrap.light details.pd-ch{border-color: rgba(20,26,42,.10);background: rgba(20,26,42,.02);}
        details.pd-ch[open]{background: rgba(215,181,109,.06); border-color: rgba(215,181,109,.18);}
        details.pd-ch summary{cursor:pointer;padding: 12px 14px;font-weight: 850;font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;letter-spacing:.01em;list-style:none;position:relative;}
        details.pd-ch summary::-webkit-details-marker{display:none;}
        details.pd-ch summary::after{content:"＋";position:absolute;right: 14px; top: 10px;font-size: 18px;color: var(--muted);}
        details.pd-ch[open] summary::after{content:"—"; color: var(--gold);}
        .pd-body{padding: 0 14px 14px 14px;}
        .pd-quote{margin-top: 12px;padding: 12px 12px;border-radius: 12px;border: 1px solid rgba(120,160,255,.22);background: rgba(120,160,255,.08);font-style: italic;}
        .pd-footerline{margin-top: 14px; color: var(--muted);}
        .pd-quiz{padding: 18px 26px 22px 26px;}
        .pd-qtitle{margin: 0 0 6px 0;font-size: 22px;letter-spacing:.01em;}
        .pd-qsub{margin: 0 0 14px 0;color: var(--muted);line-height: 1.6;}
        .qcard{border-radius: 16px;border: 1px solid rgba(255,255,255,.10);background: rgba(255,255,255,.03);padding: 14px;}
        .pd-wrap.light .qcard{border-color: rgba(20,26,42,.10);background: rgba(20,26,42,.02);}
        .qrow{display:grid;grid-template-columns: repeat(3, minmax(0, 1fr));gap: 12px;}
        .q{border-radius: 14px;border: 1px solid rgba(255,255,255,.08);background: rgba(0,0,0,.10);padding: 12px;display:flex;gap: 10px;align-items:flex-start;}
        .pd-wrap.light .q{background: rgba(255,255,255,.65);border-color: rgba(20,26,42,.10);}
        .qnum{width: 30px; height: 30px;border-radius: 10px;display:flex; align-items:center; justify-content:center;background: rgba(215,181,109,.14);border: 1px solid rgba(215,181,109,.25);color: var(--ink);font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;font-weight: 900;}
        .qtext{font-weight: 850;font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;margin-bottom: 8px;}
        .qopts{display:grid; gap: 8px;}
        .opt{display:flex; gap: 8px; align-items:center;cursor:pointer;color: rgba(233,238,252,.90);font-size: 14px;line-height: 1.3;}
        .pd-wrap.light .opt{color: rgba(20,26,42,.88);}
        .opt input{transform: translateY(1px);}
        .qactions{display:flex; gap: 10px; flex-wrap: wrap;align-items:center;margin-top: 12px;}
        .qhint{color: var(--muted); font-size: 13px;}
        .qresult{margin-top: 12px;border-radius: 14px;border: 1px solid rgba(120,160,255,.18);background: rgba(120,160,255,.07);padding: 12px;color: rgba(233,238,252,.92);line-height: 1.55;}
        .pd-wrap.light .qresult{color: rgba(20,26,42,.88);}
        .pd-foot{padding: 16px 26px 22px 26px;background: rgba(0,0,0,.18);border-top: 1px solid rgba(255,255,255,.06);}
        .pd-wrap.light .pd-foot{background: rgba(20,26,42,.03);border-top-color: rgba(20,26,42,.08);}
        .pd-stamp{color: var(--gold);font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;letter-spacing:.12em;text-transform: uppercase;font-size: 12px;margin-bottom: 8px;}
        .pd-note{margin:0; color: var(--muted); font-size: 14px;}
        @media (max-width: 980px){.pd-figures{grid-template-columns: repeat(2, minmax(140px, 1fr));}.pd-stage{min-height: 620px;}.pd-pillars{display:none;}.qrow{grid-template-columns: 1fr;}.pd-bubble{position:relative; left:auto; bottom:auto; margin-top: 12px;}}
        @media (max-width: 520px){.pd-header{padding: 20px 16px 12px 16px;}.pd-text{padding: 14px 16px 16px 16px;}.pd-quiz{padding: 14px 16px 18px 16px;}.pd-foot{padding: 14px 16px 18px 16px;}.pd-stage{margin: 12px 14px 10px 14px;}}
      `}</style>
    </section>
  );
}