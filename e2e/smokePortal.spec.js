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
  '/termos-de-uso-fixalog',
  '/contato',
  '/contribuir',
];

const ROTAS_ACESSIBILIDADE = ['/', '/app', '/editor', '/termos-de-uso'];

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
});
