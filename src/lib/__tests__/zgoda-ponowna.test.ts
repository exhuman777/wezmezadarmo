// Pasek zgody na cookies (public/zgoda.js): kto cofnie zgodę i wyrazi ją ponownie na tej samej stronie, znowu jest liczony.
// Do 26.12.2026 druga zgoda zapisywała „tak”, ale Google zostawał z „denied”. Skrypt działa tu na atrapie strony, bez sieci.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

const KOD = readFileSync(join(process.cwd(), 'public', 'zgoda.js'), 'utf8')

class Wezel {
  style: Record<string, string> = {}
  dzieci: Wezel[] = []
  sluch: Record<string, () => void> = {}
  textContent = ''
  rodzic?: Wezel
  constructor(readonly tag: string) {}
  setAttribute() {}
  addEventListener(zdarzenie: string, f: () => void) {
    this.sluch[zdarzenie] = f
  }
  appendChild(d: Wezel) {
    this.dzieci.push(d)
    d.rodzic = this
  }
  remove() {
    if (this.rodzic) this.rodzic.dzieci = this.rodzic.dzieci.filter((x) => x !== this)
  }
}

type Okno = Record<string, unknown> & { dataLayer?: ArrayLike<unknown>[]; zgodaCookies?: () => void }

function szukajPrzycisku(w: Wezel, tekst: string): Wezel | undefined {
  if (w.tag === 'button' && w.textContent === tekst) return w
  for (const d of w.dzieci) {
    const trafiony = szukajPrzycisku(d, tekst)
    if (trafiony) return trafiony
  }
  return undefined
}

function strona(ga: string) {
  const pamiec = new Map<string, string>()
  const okno: Okno = {}
  const head = new Wezel('head')
  const body = new Wezel('body')
  const document = {
    currentScript: { getAttribute: (n: string) => (n === 'data-ga' ? ga : null) },
    documentElement: { lang: 'pl' },
    head,
    body,
    readyState: 'complete',
    cookie: '',
    createElement: (tag: string) => new Wezel(tag),
    createTextNode: (tekst: string) => {
      const w = new Wezel('#text')
      w.textContent = tekst
      return w
    },
    addEventListener() {},
  }
  const localStorage = {
    getItem: (k: string) => pamiec.get(k) ?? null,
    setItem: (k: string, w: string) => pamiec.set(k, String(w)),
  }
  new Function('window', 'document', 'localStorage', 'location', 'setTimeout', KOD)(
    okno,
    document,
    localStorage,
    { hostname: 'strona.test', search: '' },
    (f: () => void) => f(),
  )
  return {
    okno,
    pamiec,
    klik(tekst: string) {
      if (!body.dzieci.length) okno.zgodaCookies?.()
      const przycisk = szukajPrzycisku(body, tekst)
      if (!przycisk) throw new Error(`brak przycisku „${tekst}”`)
      przycisk.sluch.click()
    },
    zgoda() {
      const zmiany = (okno.dataLayer ?? []).filter((a) => a[0] === 'consent' && a[1] === 'update')
      return (zmiany.at(-1)?.[2] as { analytics_storage?: string } | undefined)?.analytics_storage
    },
    tagi: () => head.dzieci.filter((d) => d.tag === 'script').length,
  }
}

test('przed decyzją i po samej odmowie tag Google się nie wczytuje', () => {
  const s = strona('G-TEST1')
  expect(s.tagi()).toBe(0)
  s.klik('Odrzucam')
  expect(s.tagi()).toBe(0)
  expect(s.zgoda()).toBeUndefined()
  expect(s.pamiec.get('zgoda-cookies-v1')).toBe('nie')
})

test('zgoda, cofnięcie i ponowna zgoda bez przeładowania: pomiar znowu działa', () => {
  const s = strona('G-TEST1,G-TEST2')
  s.klik('Akceptuję')
  expect(s.zgoda()).toBe('granted')
  s.klik('Odrzucam')
  expect(s.zgoda()).toBe('denied')
  expect(s.okno['ga-disable-G-TEST1']).toBe(true)
  expect(s.okno['ga-disable-G-TEST2']).toBe(true)
  s.klik('Akceptuję')
  expect(s.zgoda()).toBe('granted')
  expect(s.okno['ga-disable-G-TEST1']).toBe(false)
  expect(s.okno['ga-disable-G-TEST2']).toBe(false)
  expect(s.tagi()).toBe(1)
  expect(s.pamiec.get('zgoda-cookies-v1')).toBe('tak')
})
