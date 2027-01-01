import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { iniciarServidorDistCsp } from './servidorDistCsp.mjs';

let servidor;
let urlBase;

const ROTAS_PRINCIPAIS = [
  '/',
  '/app',
  '/editor',
  '/editor/beta/',
  '/termos-de-uso',
  '/politica-de-privacidade',
  '/excluir-conta',
  '/termos-de-uso-fixalog',
  '/contato',
  '/contribuir',
  '/en/',
  '/ja/',
  '/ar/',
  '/ar/editor',
  '/en/termos-de-uso',
  '/en/excluir-conta',
  '/ar/excluir-conta',
  '/ar/termos-de-uso-fixalog',
];

const ROTAS_ACESSIBILIDADE = ['/', '/app', '/editor', '/termos-de-uso', '/excluir-conta', '/en/', '/ja/', '/ar/'];

test.beforeAll(async () => {
  const iniciado = await iniciarServidorDistCsp();
  servidor = iniciado.servidor;
  urlBase = iniciado.urlBase;
});

test.afterAll(async () => {
  if (servidor) {
    await new Promise((resolve) => servidor.close(resolve));
  }
});

async function prepararInterceptacaoTelemetria(page) {
  await page.route('https://analytics.arestaclimb.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: 'window.umami = { track: function () {} };',
    }),
  );
  await page.route('https://*.ingest.us.sentry.io/**', (route) =>
    route.fulfill({ status: 200, body: '{}' }),
  );
}

test.describe('Smoke E2E do Portal com CSP Real e Acessibilidade', () => {
  test('carrega todas as páginas principais sem erros de console, exceções nem violações de CSP', async ({ page }) => {
    await prepararInterceptacaoTelemetria(page);

    for (const rota of ROTAS_PRINCIPAIS) {
      const errosPagina = [];
      const errosConsole = [];
      const violacoesCsp = [];

      const aoErro = (erro) => errosPagina.push(erro.message);
      const aoConsole = (msg) => {
        if (msg.type() === 'error') {
          errosConsole.push(msg.text());
        }
      };

      page.on('pageerror', aoErro);
      page.on('console', aoConsole);

      await page.addInitScript(() => {
        window.__violacoesCsp = [];
        document.addEventListener('securitypolicyviolation', (ev) => {
          window.__violacoesCsp.push({
            diretiva: ev.violatedDirective,
            bloqueado: ev.blockedURI,
          });
        });
      });

      const resposta = await page.goto(`${urlBase}${rota}`, { waitUntil: 'networkidle' });
      expect(resposta?.status(), `Status HTTP inesperado em ${rota}`).toBe(200);
      expect(resposta?.headers()['content-security-policy']).toContain("default-src 'self'");

      const cspColetadas = await page.evaluate(() => window.__violacoesCsp || []);
      violacoesCsp.push(...cspColetadas);

      page.off('pageerror', aoErro);
      page.off('console', aoConsole);

      expect(errosPagina, `Exceções JS em ${rota}`).toEqual([]);
      expect(errosConsole, `Erros de console em ${rota}`).toEqual([]);
      expect(violacoesCsp, `Violações de CSP em ${rota}`).toEqual([]);
    }
  });

  test('executa jornadas interativas na página inicial (tema, vitrine, FAQ e modal QR) e valida SSG legal', async ({ page }) => {
    await prepararInterceptacaoTelemetria(page);

    await page.goto(`${urlBase}/`, { waitUntil: 'networkidle' });

    // Alternância de tema
    const temaInicial = await page.locator('html').getAttribute('data-theme');
    await page.locator('#themeToggle').click();
    const temaAposClique = await page.locator('html').getAttribute('data-theme');
    expect(temaAposClique).not.toBe(temaInicial);

    // Vitrine interativa
    const segundaAba = page.locator('.showcase-tab').nth(1);
    await segundaAba.click();
    await expect(segundaAba).toHaveAttribute('aria-selected', 'true');

    // FAQ acordeão
    const primeiraPergunta = page.locator('.faq-question').first();
    await primeiraPergunta.click();
    await expect(primeiraPergunta).toHaveAttribute('aria-expanded', 'true');

    // Modal QR Code (visível no desktop ou acionável via botão)
    const botaoQr = page.locator('#open-qr-modal, .btn-open-qr').first();
    if (await botaoQr.isVisible()) {
      await botaoQr.click();
      await expect(page.locator('#qr-modal')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#qr-modal')).toBeHidden();
    }

    // Documento legal pré-renderizado via SSG sem loader
    await page.goto(`${urlBase}/termos-de-uso`, { waitUntil: 'networkidle' });
    await expect(page.locator('main[data-prerenderizado="true"]')).toBeVisible();
    await expect(page.locator('#markdown-container .loader')).toHaveCount(0);
    await expect(page.locator('#markdown-container')).toContainText('TERMOS DE USO');
  });

  test('cumpre acessibilidade sem violações críticas ou sérias (axe-core)', async ({ page }) => {
    await prepararInterceptacaoTelemetria(page);

    for (const rota of ROTAS_ACESSIBILIDADE) {
      await page.goto(`${urlBase}${rota}`, { waitUntil: 'networkidle' });

      if (rota === '/editor') {
        for (const idAba of ['#tab-btn-windows', '#tab-btn-macos', '#tab-btn-linux']) {
          await page.locator(idAba).click();
          await page.evaluate(() =>
            Promise.all(document.getAnimations().map((animacao) => animacao.finished.catch(() => {}))),
          );
          const resultados = await new AxeBuilder({ page }).analyze();
          const graves = resultados.violations.filter(
            (v) => v.impact === 'critical' || v.impact === 'serious',
          );
          expect(
            graves.map((v) => `${v.id} (${v.impact}): ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
            `Violações graves de acessibilidade em ${rota} (${idAba})`,
          ).toEqual([]);
        }
        continue;
      }

      const resultados = await new AxeBuilder({ page }).analyze();
      const graves = resultados.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(
        graves.map((v) => `${v.id} (${v.impact}): ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
        `Violações graves de acessibilidade em ${rota}`,
      ).toEqual([]);
    }
  });

  test('valida jornada multilíngue (seletor sem bandeiras, RTL árabe sem letter-spacing, #privacy-policy reescrito e 404 localizado)', async ({ page }) => {
    await prepararInterceptacaoTelemetria(page);

    // Seletor de idioma preserva rota atual ao navegar /editor -> /ja/editor
    await page.goto(`${urlBase}/editor`, { waitUntil: 'networkidle' });
    const seletor = page.locator('details.seletor-idioma');
    await seletor.locator('summary').click();
    await expect(seletor).toHaveAttribute('open', '');
    await seletor.locator('a[href="/ja/editor"]').click();
    await page.waitForURL('**/ja/editor');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    // Árabe RTL com fonte self-hosted e letter-spacing computado igual a 0px/normal
    const fontesCarregadas = [];
    page.on('response', (resp) => {
      if (resp.url().includes('/fonts/NotoSansArabic')) {
        fontesCarregadas.push(resp.status());
      }
    });
    await page.goto(`${urlBase}/ar/editor`, { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('#flatpak-install-cmd')).toHaveAttribute('dir', 'ltr');
    const espacamentos = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      const kicker = document.querySelector('.store-badge-kicker');
      return [
        h1 ? getComputedStyle(h1).letterSpacing : '0px',
        kicker ? getComputedStyle(kicker).letterSpacing : '0px',
      ];
    });
    for (const valor of espacamentos) {
      expect(['0px', 'normal']).toContain(valor);
    }
    expect(fontesCarregadas.some((status) => status === 200)).toBe(true);

    // Reescrita build-time de #privacy-policy na web localizada
    await page.goto(`${urlBase}/en/termos-de-uso`, { waitUntil: 'networkidle' });
    await expect(page.locator('main[data-prerenderizado="true"]')).toBeVisible();
    await expect(
      page.locator('#markdown-container a[href="/en/politica-de-privacidade"]'),
    ).toHaveCount(1);
    await expect(page.locator('#markdown-container a[href="#privacy-policy"]')).toHaveCount(0);

    await page.goto(`${urlBase}/ar/termos-de-uso-fixalog`, { waitUntil: 'networkidle' });
    await expect(
      page.locator('#markdown-container a[href="/ar/politica-de-privacidade-fixalog"]'),
    ).toHaveCount(1);

    // 404 localizado sob /en/
    const resp404 = await page.goto(`${urlBase}/en/rota-inexistente-pma55`, {
      waitUntil: 'networkidle',
    });
    expect(resp404?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#btn-home')).toHaveAttribute('href', '/en/');
  });

  test('exibe banner discreto na raiz `/` para navegador en-US sem redirect automático e passa axe-core com seletor aberto em claro/escuro', async ({ browser }) => {
    const contextoEn = await browser.newContext({ locale: 'en-US' });
    const paginaEn = await contextoEn.newPage();
    try {
      await prepararInterceptacaoTelemetria(paginaEn);
      await paginaEn.goto(`${urlBase}/`, { waitUntil: 'networkidle' });

      // Permanece na raiz pt-BR (sem auto-redirect)
      expect(new URL(paginaEn.url()).pathname).toBe('/');
      await expect(paginaEn.locator('html')).toHaveAttribute('lang', 'pt-BR');

      // Banner visível em inglês apontando para /en/
      const banner = paginaEn.locator('#banner-sugestao-idioma');
      await expect(banner).toBeVisible();
      await expect(banner.locator('.banner-idioma-acao')).toHaveAttribute('href', '/en/');

      // Abre o seletor de idioma e audita axe-core nos temas claro e escuro
      const seletor = paginaEn.locator('details.seletor-idioma');
      await seletor.locator('summary').click();
      await expect(seletor).toHaveAttribute('open', '');

      for (const tema of ['light', 'dark']) {
        await paginaEn.evaluate(async (t) => {
          document.documentElement.setAttribute('data-theme', t);
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          await Promise.all(
            document.getAnimations().map((animacao) => animacao.finished.catch(() => {})),
          );
        }, tema);
        const construtor =
          tema === 'dark'
            ? new AxeBuilder({ page: paginaEn }).include([
                'details.seletor-idioma',
                '#banner-sugestao-idioma',
              ])
            : new AxeBuilder({ page: paginaEn });
        const resultados = await construtor.analyze();
        const graves = resultados.violations.filter(
          (v) => v.impact === 'critical' || v.impact === 'serious',
        );
        expect(
          graves.map((v) => `${v.id} (${v.impact}): ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
          `Violações graves de acessibilidade com seletor aberto e banner ativo (${tema})`,
        ).toEqual([]);
      }

      // Fecha o seletor via Escape antes de dispensar o banner (testando também fechamento acessível)
      await paginaEn.keyboard.press('Escape');
      await expect(seletor).not.toHaveAttribute('open', '');

      // Dispensa persiste após reload
      await banner.locator('.banner-idioma-fechar').click();
      await expect(banner).toBeHidden();
      await paginaEn.reload({ waitUntil: 'networkidle' });
      await expect(banner).toBeHidden();
    } finally {
      await contextoEn.close();
    }
  });

  test('mantém todos os itens do cabeçalho em linha única sem quebra ou overflow em desktop, tablet e mobile', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium-desktop', 'Matriz de viewports executada uma única vez no projeto desktop');
    await prepararInterceptacaoTelemetria(page);

    const viewports = [
      { largura: 1440, altura: 900, exigeMenuDesktop: true },
      { largura: 1280, altura: 800, exigeMenuDesktop: true },
      { largura: 1180, altura: 800, exigeMenuDesktop: true },
      { largura: 1161, altura: 800, exigeMenuDesktop: true },
      { largura: 1160, altura: 800, exigeMenuDesktop: false },
      { largura: 1024, altura: 800, exigeMenuDesktop: false },
      { largura: 961, altura: 800, exigeMenuDesktop: false },
      { largura: 768, altura: 1024, exigeMenuDesktop: false },
      { largura: 390, altura: 844, exigeMenuDesktop: false },
      { largura: 360, altura: 800, exigeMenuDesktop: false },
    ];

    const rotasCabecalho = [
      '/',
      '/app',
      '/editor',
      '/editor/beta/',
      '/editor/beta/certificado-instalado/',
      '/termos-de-uso',
    ];

    for (const rota of rotasCabecalho) {
      await page.goto(`${urlBase}${rota}`, { waitUntil: 'networkidle' });

      for (const vp of viewports) {
        await page.setViewportSize({ width: vp.largura, height: vp.altura });

        if (rota === '/' && vp.exigeMenuDesktop) {
          await expect(
            page.locator('.navlinks'),
            `Menu principal deve ficar visível em ${rota} (${vp.largura}px)`,
          ).toBeVisible();
        }

        const problemas = await page.evaluate(() => {
          const header = document.querySelector('header');
          if (!header) return ['Cabeçalho <header> ausente'];

          const listaProblemas = [];
          const larguraViewport = window.innerWidth;

          if (header.scrollWidth > header.clientWidth + 1) {
            listaProblemas.push(
              `Overflow horizontal no header: scrollWidth=${header.scrollWidth} > clientWidth=${header.clientWidth}`,
            );
          }

          const itens = Array.from(header.querySelectorAll('a, button'));
          const visiveis = [];

          for (const el of itens) {
            const estilo = window.getComputedStyle(el);
            if (estilo.display === 'none' || estilo.visibility === 'hidden') continue;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) continue;

            const rotulo = el.textContent.trim().replace(/\s+/g, ' ');

            if (rect.left < -1 || rect.right > larguraViewport + 1) {
              listaProblemas.push(
                `Item fora da viewport: "${rotulo}" (left=${Math.round(rect.left)}, right=${Math.round(rect.right)}, viewport=${larguraViewport})`,
              );
            }

            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            const linhasY = [];
            let no;
            while ((no = walker.nextNode())) {
              if (!no.textContent || !no.textContent.trim()) continue;
              const range = document.createRange();
              range.selectNodeContents(no);
              const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
              for (const r of rects) {
                if (!linhasY.some((y) => Math.abs(y - r.top) <= 6)) {
                  linhasY.push(r.top);
                }
              }
            }

            if (linhasY.length > 1) {
              listaProblemas.push(`Texto quebrado em ${linhasY.length} linhas em "${rotulo}"`);
            }

            visiveis.push({ rotulo, rect });
          }

          for (let i = 0; i < visiveis.length; i++) {
            for (let j = i + 1; j < visiveis.length; j++) {
              const a = visiveis[i];
              const b = visiveis[j];
              const sobrepoeX = a.rect.left < b.rect.right - 1 && a.rect.right > b.rect.left + 1;
              const sobrepoeY = a.rect.top < b.rect.bottom - 1 && a.rect.bottom > b.rect.top + 1;
              if (sobrepoeX && sobrepoeY) {
                listaProblemas.push(`Sobreposição entre "${a.rotulo}" e "${b.rotulo}"`);
              }
            }
          }

          if (visiveis.length > 1) {
            const centrosY = visiveis.map((x) => x.rect.top + x.rect.height / 2);
            const diferencaY = Math.max(...centrosY) - Math.min(...centrosY);
            if (diferencaY > 12) {
              listaProblemas.push(
                `Itens do cabeçalho em múltiplas fileiras (diferença vertical de centros: ${Math.round(diferencaY)}px)`,
              );
            }
          }

          return listaProblemas;
        });

        expect(problemas, `Problemas de layout no cabeçalho em ${rota} (${vp.largura}px)`).toEqual([]);
      }
    }
  });
});
