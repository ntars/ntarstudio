// Integration suite. Run explicitly after building the site and installing Playwright browsers.
// Optional arguments select a browser and subset, e.g. node tests/browser.mjs firefox mobile.
import { strict as assert } from "node:assert"
import { readFile } from "node:fs/promises"
import { pathToFileURL } from "node:url"
import { resolve } from "node:path"
import { chromium, firefox, webkit } from "playwright"
import { serve } from "../scripts/preview.mjs"

// `chrome` drives the installed Google Chrome through Playwright's channel
// option (the bundled Chromium download is optional).
const engines = {chromium, chrome: chromium, firefox, webkit}
const [engineName = "all", scenario = "all"] = process.argv.slice(2)
const folder = new URL("../dist/",import.meta.url)
const standalone = process.env.TAYCHO_HTML
  ? pathToFileURL(resolve(process.env.TAYCHO_HTML)).href
  : new URL("index.html",folder).href
const data = JSON.parse(await readFile(new URL("../src/content/github.json",import.meta.url)))
const pageCount = data.repos.filter(r=>!r.fork && r.name !== "ntars").length
const asURL = value => new URL(value).hash
const tasks = { desktop, mobile, resilience, layout, returns, projectIcons, materials, windowMotion, settings, polish }
assert.ok(engineName === "all" || Object.hasOwn(engines,engineName),"Unknown browser")
assert.ok(scenario === "all" || Object.hasOwn(tasks,scenario),"Unknown scenario")
const server = await serve()
const served = "http://127.0.0.1:"+server.address().port+"/"

async function openPage(browser, opts = {}, url = served, script) {
  const page = await browser.newPage({
    viewport:{width:1440,height:900}, locale:"zh-CN", colorScheme:"light",
    timezoneId:"Asia/Shanghai", ...opts
  })
  page.setDefaultTimeout(8000)
  const faults = [], requests = [], notices = new Set()
  page.on("pageerror",error=>faults.push(error.message))
  page.on("console",message=>{
    const text = message.text().slice(0,210)
    // Firefox may probe /favicon.ico on HTTP pages that deliberately declare no icon.
    // CSP must reject that browser default before a request or any image is produced.
    const blockedDefault = browser.browserType().name()==="firefox" &&
      text.includes("Content-Security-Policy") && text.includes("(img-src) at "+served+"favicon.ico")
    if (blockedDefault) notices.add("Firefox blocked its built-in favicon probe under img-src 'none'")
    else if (message.type()==="error") faults.push(text)
    else if (message.type()==="warning") notices.add(text.replace(/0x[a-f0-9]+/gi,"<id>"))
  })
  page.on("request",request=>{
    if (!request.url().startsWith("data:")) requests.push(request.url())
  })
  if (script) await page.addInitScript(script)
  await page.goto(url)
  await page.locator(".profile-widget").waitFor()
  await page.evaluate(()=>document.fonts.ready)
  return {
    page,
    find: selector=>page.locator(selector),
    click: selector=>page.locator(selector).click(),
    press: key=>page.keyboard.press(key),
    async route(expected) {
      await page.waitForFunction(hash=>location.hash===hash,expected)
      assert.equal(asURL(page.url()),expected)
    },
    async finish() {
      const engine = await page.locator(".wallpaper").getAttribute("data-engine")
      assert.equal(await page.evaluate(()=>document.images.length),0)
      assert.deepEqual(requests.filter(value=>![served,standalone].includes(value.split("#")[0])),[])
      assert.deepEqual(faults,[])
      await page.close()
      return {engine,warnings:[...notices]}
    }
  }
}

async function desktop(browser) {
  const {page,click,find,press,route,finish} = await openPage(browser)
  await find(".wallpaper[data-rendered=celosia]").waitFor()
  assert.equal(await find("[data-battery]").isVisible(),true)
  assert.equal(await find(".avatar").first().textContent(),"玖")
  await click(".profile-widget")
  await route("#/github")
  assert.equal(await find(".cells i").count(),data.contributions.length)
  await find(".scrubber input").focus()
  await press("Home")
  assert.match(await find("[data-summary]").innerText(),/01-01/)
  await click('[data-language="Dart"]')
  await route("#/github/repos")
  assert.equal(await find(".repo-entry").count(),data.repos.filter(r=>r.language==="Dart").length)
  await find(".repo-search input").fill("__unknown__")
  await click("[data-reset-repos]")
  assert.equal(await find(".repo-entry").count(),data.repos.length)
  await click('[data-github-tab="activity"]')
  await route("#/github/activity")
  assert.equal(await find(".gh-activity button").count(),data.repos.length)
  await page.goBack()
  await route("#/github/repos")
  await page.goForward()
  await route("#/github/activity")
  await press("Escape")
  await click("[data-dock=projects]")
  await route("#/projects")
  assert.equal(await find(".inspect").count(),pageCount)
  await click('[data-layout-button="list"]')
  await find(".catalog-top input").fill("中文 行简")
  assert.equal(await find(".inspect").count(),1)
  await click('[data-favorite="Serica"]')
  await click(".inspect")
  await route("#/projects/Serica")
  await click('[data-demo-value="Go"]')
  assert.match(await find(".language code").innerText(),/func sum/)
  await click(".detail-bar [data-tour]")
  await route("#/tour/Serica")
  await press("ArrowRight")
  await route("#/tour/Xael")
  const day = await find(".tour .almanac-sheet").innerText()
  await click(".tour .demo-date button:last-child")
  assert.notEqual(await find(".tour .almanac-sheet").innerText(),day)
  await press("ArrowRight")
  await route("#/tour/Ondra")
  await click('.tour [data-demo-value="0"]')
  assert.match(await find(".tour .memory").innerText(),/咖啡店/)
  await press("Escape")
  await route("#/projects/Serica")
  await click("[data-return]")
  assert.equal(await find(".catalog-top input").inputValue(),"中文 行简")
  await click('[data-group="我的收藏"]')
  assert.equal(await find(".inspect").count(),1)
  await press("Escape")
  await press("Control+k")
  await find(".global-search input").fill("空谷")
  await press("Enter")
  await route("#/projects/Ondra")
  await page.reload()
  await find(".detail-heading").waitFor()
  assert.match(await find(".detail-heading").innerText(),/空谷/)
  await click("[data-return]")
  await click('[data-group="我的收藏"]')
  assert.equal(await find("[data-favorite=Serica]").getAttribute("aria-pressed"),"true")
  await click(".win-projects [data-op=min]")
  await click("[data-dock=projects]")
  await click(".win-projects [data-op=max]")
  assert.equal(await find(".win-projects").getAttribute("data-placement"),"max")
  await click(".win-projects [data-op=max]")
  async function drag(selector, destination) {
    const rect = await find(selector).boundingBox()
    assert.ok(rect)
    const x = rect.x+rect.width/2,y = rect.y+rect.height/2
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(...destination(x,y),{steps:6})
    await page.mouse.up()
  }
  await page.waitForFunction(()=>document.querySelector(".win-projects").getAnimations().length === 0)
  const former = await find(".win-projects").boundingBox()
  await drag(".win-projects [data-edge=e]",(x,y)=>[x-116,y])
  const resized = await find(".win-projects").boundingBox()
  assert.ok(resized.width<former.width-100)
  await drag(".win-projects .titlebar",(_,y)=>[4,y])
  assert.equal(await find(".win-projects").getAttribute("data-placement"),"left")
  await click("[data-dock=github]")
  await click(".menubar [data-panel=windows]")
  await click('[data-action="right"]')
  assert.equal(await find(".win-github").getAttribute("data-placement"),"right")
  await click(".menubar [data-panel=windows]")
  await click('[data-action="desktop"]')
  assert.equal(await find(".window:not([inert]):visible").count(),0)
  await page.waitForFunction(()=>!document.querySelector(".window[data-departing]"))
  assert.equal(await find(".window:visible").count(),0)
  await click("[data-dock=terminal]")
  await find(".console input").fill("open 空谷")
  await press("Enter")
  await route("#/projects/Ondra")
  await click(".win-projects [data-op=close]")
  await find(".console input").focus()
  await press("ArrowUp")
  assert.equal(await find(".console input").inputValue(),"open 空谷")
  await find(".console input").fill("<input id='unsafe'>")
  await press("Enter")
  assert.equal(await find("#unsafe").count(),0)
  await press("Escape")
  await page.locator("#desktop").click({button:"right",position:{x:700,y:444}})
  await click(".panel-context [data-action=scenery]")
  await press("ArrowLeft")
  await find(".wallpaper[data-rendered=night]").waitFor()
  await press("Escape")
  await click("[data-panel=control]")
  await click(".panel-control [data-appearance=dark]")
  await click(".panel-control [data-open=settings]")
  await click('.settings-list [data-settings-section="access"]')
  await click("[data-toggle=reduce]")
  await click('.settings-list [data-settings-section="desktop"]')
  await click("[data-toggle=widgets]")
  assert.equal(await find("html").getAttribute("data-theme"),"dark")
  assert.equal(await find("html").getAttribute("data-motion"),"reduce")
  assert.ok(await find(".widgets").isHidden())
  await click('.settings-list [data-settings-section="access"]')
  await click("[data-reset-settings]")
  assert.ok(await find(".widgets").isVisible())
  assert.equal(await find("html").getAttribute("data-theme"),"light")
  await press("Escape")
  await click("[data-panel=help]")
  await click(".menu [data-action=guide]")
  await click(".panel-guide [data-open=launcher]")
  await click(".app-tray [data-open=mail]")
  assert.equal(await find(".contact-lines [data-copy]").count(),4)
  assert.match(await find(".letter-heading a").getAttribute("href"),/^mailto:ntars/)
  await press("Escape")
  await click("[data-panel=network]")
  await page.context().setOffline(true)
  await find(".panel-network h2").getByText("浏览器显示离线").waitFor({timeout:2500}).catch(async()=>{
    // Some engines do not expose simulated network changes through navigator.onLine.
    const connected = await page.evaluate(()=>navigator.onLine)
    assert.equal(await find(".panel-network h2").innerText(),connected?"浏览器显示在线":"浏览器显示离线")
  })
  await click(".panel-network [data-open=github]")
  await route("#/github")
  await page.context().setOffline(false)
  return finish()
}

async function mobile(browser) {
  const {page,click,press,find,route,finish} = await openPage(browser,{
    hasTouch:true,viewport:{width:390,height:844},reducedMotion:"reduce"
  },standalone)
  const tap = selector => find(selector).tap()
  assert.equal(await find("html").getAttribute("data-motion"),"reduce")
  await tap(".compact-tour")
  await route("#/tour/Ondra")
  // Dispatch the same touch deltas on engines without Playwright's swipe API.
  async function swipe(selector) {
    await find(selector).evaluate(el=>{
      const fire = (name,x)=> {
        const point = {screenX:x,screenY:405,clientX:x,clientY:405}
        const event = new Event(name,{bubbles:true,cancelable:true})
        Object.defineProperties(event,{touches:{value:name==="touchstart"?[point]:[]},changedTouches:{value:[point]}})
        el.dispatchEvent(event)
      }
      fire("touchstart",300)
      fire("touchend",86)
    })
  }
  await swipe(".tour-copy p")
  await route("#/tour/Serica")
  await tap(".tour-detail")
  await route("#/projects/Serica")
  await tap('.detail-view [data-demo-value="C"]')
  assert.match(await find(".detail-view .language code").innerText(),/int sum/)
  await tap("[data-return]")
  await tap('[data-group="开发工具"]')
  assert.ok(await find(".inspect").count()>0)
  await find(".inspect").first().tap()
  await tap("[data-return]")
  assert.equal(await find('[data-group="开发工具"]').getAttribute("aria-pressed"),"true")
  await tap(".win-projects [data-op=close]")
  await tap(".profile-widget")
  await tap('[data-github-tab="repos"]')
  await find(".repo-search input").fill("Ondra")
  await tap(".repo-inspect[data-project=Ondra]")
  await route("#/projects/Ondra")
  assert.equal(await find(".window:visible").count(),1)
  await tap(".win-projects [data-op=close]")
  await route("#/github/repos")
  assert.equal(await find(".repo-search input").inputValue(),"Ondra")
  await tap(".win-github [data-op=close]")
  await tap("[data-dock=launcher]")
  await tap(".app-tray [data-open=calendar]")
  await tap('[data-month="1"]')
  assert.equal(await find("[data-select-day]").count(),42)
  await click(".calendar-grid [aria-pressed=true]")
  const date = asURL(page.url())
  await press("ArrowLeft")
  assert.notEqual(asURL(page.url()),date)
  await tap('[data-month="0"]')
  await route("#/calendar")
  await tap(".lights [data-op=close]")
  await tap("[data-panel=control]")
  await tap(".panel-control [data-action=scenery]")
  await swipe(".observation")
  await find(".wallpaper[data-rendered=tahoe]").waitFor()
  await page.touchscreen.tap(155,325)
  await find("dialog.observation").waitFor({state:"hidden"})
  await tap("[data-dock=launcher]")
  await tap(".app-tray [data-open=system]")
  assert.match(await find(".credit").innerText(),/Geological Survey/)
  return finish()
}

async function resilience(browser) {
  const cases = []
  const {page,click,find,finish} = await openPage(browser,{},standalone+"#/projects/Ondra",()=>{
    Object.defineProperty(window,"localStorage",{get(){throw new DOMException("storage denied","SecurityError")}})
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type,options) {
      return type === "webgl2" ? null : original.call(this,type,options)
    }
  })
  await find('.wallpaper[data-engine="2d"]').waitFor()
  await click(".detail-bar .pin")
  assert.equal(await find(".detail-bar .pin").getAttribute("aria-pressed"),"true")
  await page.evaluate(()=>{location.hash="#/projects/%E0%A4%A"})
  await find(".gallery").waitFor()
  await page.evaluate(()=>{location.hash="#/calendar/2024-02-29"})
  await find('[data-select-day="2024-02-29"][aria-pressed="true"]').waitFor()
  await click("[data-panel=control]")
  await click(".panel-control [data-preset=night]")
  await find('.wallpaper[data-engine="2d"][data-rendered="night"]').waitFor()
  cases.push(await finish())
  if (browser.browserType().name()==="chromium") {
    const gl = await openPage(browser,{viewport:{width:1152,height:720}})
    await gl.find('.wallpaper[data-engine="webgl2"]').waitFor()
    const canLose = await gl.page.evaluate(()=>{
      const ctx = document.querySelector("canvas").getContext("webgl2")
      window.lose = ctx.getExtension("WEBGL_lose_context")
      window.lose?.loseContext()
      return !!window.lose
    })
    if (canLose) {
      await gl.find('.wallpaper[data-engine="2d"]').waitFor()
      await gl.click("[data-dock=wallpapers]")
      await gl.click(".scenery-page [data-preset=snow]")
      await gl.find('.wallpaper[data-engine="2d"][data-rendered="snow"]').waitFor()
      await gl.page.setViewportSize({width:430,height:860})
      await gl.page.evaluate(()=>window.lose.restoreContext())
      await gl.find('.wallpaper[data-engine="webgl2"][data-rendered="snow"]').waitFor()
      assert.equal(await gl.find("canvas").count(),1)
    } else console.warn("SKIP context loss extension unavailable")
    cases.push(await gl.finish())
    const basic = await openPage(browser,{forcedColors:"active"},standalone,()=>{
      HTMLCanvasElement.prototype.getContext = ()=>null
    })
    await basic.find('.wallpaper[data-engine="css"]').waitFor()
    await basic.click("[data-dock=projects]")
    await basic.click(".inspect[data-project=Xael]")
    assert.ok(await basic.find(".almanac").isVisible())
    cases.push(await basic.finish())
    const noScript = await browser.newPage({javaScriptEnabled:false,viewport:{width:480,height:320}})
    await noScript.goto(served)
    assert.equal(await noScript.locator(".fallback li").count(),3)
    const tip = noScript.locator(".fallback p").last()
    await tip.scrollIntoViewIfNeeded()
    const tipRect = await tip.boundingBox()
    assert.ok(tipRect.y + tipRect.height <= 321)
    await noScript.close()
  }
  return cases
}

async function returns(browser) {
  const {page,find,click,route,finish} = await openPage(browser,{
    viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"
  },standalone)
  await click("[data-dock=projects]")
  await route("#/projects")
  for (const name of ["Ondra","Serica","Xael"]) {
    const open = find(`.inspect[data-project="${name}"]`)
    await open.scrollIntoViewIfNeeded()
    await open.tap()
    await route("#/projects/"+name)
    await click("[data-return]")
    await route("#/projects")
    const box = await open.boundingBox()
    const list = await find(".catalog-list").boundingBox()
    assert.ok(box.y >= list.y-1 && box.y+box.height <= list.y+list.height+1,"Returned item must be visible")
    assert.ok(await open.evaluate(button=>document.activeElement===button))
  }
  // Dispatch the next command in the same task, before a local history.back()
  // has completed. Its delayed hashchange must not undo the new interaction.
  await click(".inspect[data-project=Ondra]")
  await page.evaluate(() => {
    document.querySelector("[data-return]").click()
    document.dispatchEvent(new KeyboardEvent("keydown",{key:"k", ctrlKey:true}))
  })
  await route("#/projects")
  assert.equal(await find(".global-search input").count(),1)
  await page.keyboard.press("Escape")
  await click(".inspect[data-project=Ondra]")
  await page.evaluate(() => {
    document.querySelector("[data-return]").click()
    document.querySelector(".inspect[data-project=Serica]").click()
  })
  await route("#/projects/Serica")
  assert.match(await find(".detail-heading").innerText(),/行简/)
  await page.goBack()
  await route("#/projects")
  await page.goBack()
  await route("")
  await page.goto(standalone+"#/projects/Serica")
  await click("[data-return]")
  await route("#/projects")
  await find(".gallery").waitFor()
  return finish()
}

async function windowMotion(browser) {
  const {page,find,click,route,finish} = await openPage(browser,{},standalone)
  const frame = find(".win-projects")
  const settle = () => page.waitForFunction(()=>[...document.querySelectorAll(".window")].every(el=>!el.getAnimations().length))
  await click(".stack-toggle")
  await page.waitForFunction(()=>!document.querySelector("#desktop-projects").getAnimations({subtree:true}).length)
  // Measure the actual geometry in the frame in which the animation was made.
  const fromProject = await page.evaluate(()=>{
    const button = document.querySelector("#desktop-projects [data-project=Serica]")
    const center = rect=>[rect.x+rect.width/2,rect.y+rect.height/2]
    const start = center(button.querySelector(".project-icon").getBoundingClientRect())
    button.click()
    const win = document.querySelector(".win-projects")
    const first = center(win.getBoundingClientRect())
    return Math.hypot(start[0]-first[0], start[1]-first[1])
  })
  assert.ok(fromProject<2,"Window should start at the selected project, distance "+fromProject)
  await route("#/projects/Serica")
  await settle()
  await click("[data-return]")
  const name = find(".catalog-top input")
  await name.fill("行简")
  const state = await frame.evaluate(win=>{
    win.querySelector("[data-op=min]").click()
    const animation = win.getAnimations()[0]
    animation.pause()
    animation.currentTime = Number(animation.effect.getTiming().duration) * .5
    const mid = win.getBoundingClientRect()
    const inert = win.inert
    document.querySelector("[data-dock=projects]").click()
    const reversed = win.getBoundingClientRect()
    return {inert, visible:!win.hidden && !win.inert, delta:Math.abs(mid.x-reversed.x)+Math.abs(mid.width-reversed.width)}
  })
  assert.ok(state.inert && state.visible && state.delta<2,JSON.stringify(state))
  await settle()
  assert.equal(await name.inputValue(),"行简")
  await frame.evaluate(win=>{
    const max = win.querySelector("[data-op=max]")
    max.click()
    max.click()
    win.querySelector("[data-op=close]").click()
    document.querySelector("[data-dock=projects]").click()
  })
  await settle()
  assert.equal(await frame.count(),1)
  assert.equal(await find("#projects-title").count(),1)
  assert.equal(await find(".window[data-departing]").count(),0)
  await frame.evaluate(win=>win.querySelector("[data-op=min]").click())
  await page.emulateMedia({reducedMotion:"reduce"})
  await find('html[data-motion=reduce]').waitFor()
  assert.ok(await frame.isHidden())
  await click("[data-dock=projects]")
  assert.equal(await frame.evaluate(el=>el.getAnimations().length),0)
  await click(".win-projects [data-op=close]")
  assert.equal(await frame.count(),0)
  return finish()
}

async function materials(browser) {
  const {page,click,find,press,finish} = await openPage(browser)
  const root = find("html")
  const dock = find(".dock")
  const settings = find("[data-dock=settings]")
  const solid = find("[data-toggle=solid]")
  const material = () => root.getAttribute("data-material")
  const startMaterial = await material()
  const hover = await page.evaluate(()=>matchMedia("(hover: hover) and (pointer: fine)").matches)
  if (hover) {
    await settings.hover()
    await page.waitForFunction(()=>Number(document.querySelector("[data-dock=settings]").style.getPropertyValue("--zoom"))>1.15)
    assert.ok(await find("[data-dock=wallpapers]").evaluate(el=>parseFloat(el.style.getPropertyValue("--zoom"))>1))
    await page.mouse.move(1,1)
    assert.ok(!await dock.evaluate(el=>el.hasAttribute("data-tracking")))
  }
  await settings.click()
  await find(".win-settings").waitFor()
  const glass = find(".win-settings [data-glass]")
  await glass.evaluate(el=>{el.value="0"; el.dispatchEvent(new Event("input",{bubbles:true}))})
  assert.equal(await root.getAttribute("data-glass"),"clear")
  await glass.evaluate(el=>{el.value="100"; el.dispatchEvent(new Event("input",{bubbles:true}))})
  assert.equal(await root.getAttribute("data-glass"),"opaque")
  await glass.evaluate(el=>{el.value="50"; el.dispatchEvent(new Event("input",{bubbles:true}))})
  assert.equal(await root.getAttribute("data-glass"),"balanced")
  const toAccess = () => click('.settings-list [data-settings-section="access"]')
  if (startMaterial === "glass") {
    await toAccess()
    await solid.click()
    assert.equal(await material(),"solid")
    assert.ok(await dock.evaluate(el=>{
      const css=getComputedStyle(el)
      return (css.backdropFilter || css.webkitBackdropFilter) === "none" && !css.backgroundColor.startsWith("rgba(")
    }))
    await page.reload()
    await find(".win-settings").waitFor()
    await toAccess()
    assert.equal(await material(),"solid")
    await solid.click()
    assert.equal(await material(),"glass")
  } else await toAccess()
  await click("[data-toggle=contrast]")
  assert.equal(await root.getAttribute("data-contrast"),"more")
  assert.equal(await material(),"solid")
  assert.ok(await solid.isDisabled())
  assert.equal(await solid.getAttribute("aria-checked"),"true")
  await click("[data-toggle=contrast]")
  assert.equal(await material(),startMaterial)
  await page.emulateMedia({reducedMotion:"reduce"})
  await find('html[data-motion=reduce]').waitFor()
  assert.ok(await find("[data-toggle=reduce]").isDisabled())
  await press("Escape")
  await settings.hover()
  assert.ok(!await dock.evaluate(el=>el.hasAttribute("data-tracking")))
  await click(".stack-toggle")
  assert.equal(await find("#desktop-projects").evaluate(el=>el.getAnimations({subtree:true}).length),0)
  await page.emulateMedia({reducedMotion:"no-preference"})
  await find('html[data-motion=full]').waitFor()
  return {hover,startMaterial,...await finish()}
}

async function projectIcons(browser) {
  const {page,find,click,press,route,finish} = await openPage(browser,{},standalone)
  const toggle = find(".stack-toggle")
  const grid = find("#desktop-projects")
  const first = grid.locator("button").first()
  const last = grid.locator("button").last()
  assert.ok(await grid.isHidden())
  await toggle.click()
  assert.equal(await toggle.getAttribute("aria-expanded"),"true")
  assert.equal(await grid.locator("button").count(),pageCount)
  await toggle.focus()
  await press("ArrowUp")
  assert.ok(await first.evaluate(b=>b===document.activeElement))
  await press("End")
  assert.ok(await last.evaluate(b=>b===document.activeElement))
  const name = await last.getAttribute("data-project")
  await press("Enter")
  await route("#/projects/"+name)
  assert.equal(await find(".detail-intro").getAttribute("data-name"),name)
  await click(".win-projects [data-op=close]")
  await route("")
  assert.ok(await last.evaluate(b=>b===document.activeElement))
  await page.reload()
  await grid.waitFor()
  assert.equal(await toggle.getAttribute("aria-expanded"),"true")
  await press("Escape")
  await grid.waitFor({state:"hidden"})
  assert.ok(await toggle.evaluate(b=>b===document.activeElement))
  // A second action may interrupt either half of the stack transition.
  await toggle.evaluate(b=>{b.click(); b.click(); b.click()})
  await grid.waitFor()
  await first.click()
  await route("#/projects/Ondra")
  await click(".win-projects [data-op=close]")
  await click("[data-panel=view]")
  await click(".panel-view [data-action=projectIcons]")
  await grid.waitFor({state:"hidden"})
  await click("[data-dock=settings]")
  await click('.settings-list [data-settings-section="desktop"]')
  await click("[data-toggle=projectIcons]")
  assert.equal(await find("[data-toggle=projectIcons]").getAttribute("aria-checked"),"true")
  await click('.settings-list [data-settings-section="access"]')
  await click("[data-toggle=reduce]")
  await click('.settings-list [data-settings-section="desktop"]')
  await click("[data-toggle=hour12]")
  await click('.settings-list [data-settings-section="access"]')
  await click("[data-toggle=contrast]")
  await click(".win-settings [data-op=close]")
  assert.equal(await grid.evaluate(el=>el.getAnimations({subtree:true}).length),0)
  // High contrast adds a clock background. Its full box needs space at the
  // short desktop breakpoint and when a phone shows a 12-hour suffix.
  for (const [width,height] of [[1512,581],[761,581],[320,610],[568,320],[390,844]]) {
    await page.setViewportSize({width,height})
    const overlap = await grid.evaluate(el=>{
      const rect = selector => document.querySelector(selector).getBoundingClientRect()
      const clock = rect(".desktop-clock")
      const toggle = rect(".stack-toggle")
      const desk = document.querySelector("#desktop")
      return (clock.height > 0 && clock.bottom>el.getBoundingClientRect().top+1)
        || desk.scrollWidth>desk.clientWidth+1 || toggle.bottom>rect(".dock").top+1
    })
    assert.ok(!overlap,"Desktop project clearance at "+width+"×"+height)
  }
  await last.click()
  await route("#/projects/"+name)
  await click(".win-projects [data-op=close]")
  await toggle.click()
  assert.ok(await grid.isHidden())
  assert.ok(await find(".widgets").isVisible())
  await page.reload()
  await toggle.waitFor()
  assert.ok(await grid.isHidden())
  return {count:pageCount,...await finish()}
}

async function layout(browser) {
  const sizes = browser.browserType().name()==="chromium"
    ? [[1440,900],[1280,720],[1024,768],[820,600],[768,1024],[390,844],[360,740],[320,568],[844,390]]
    : [[1280,720],[360,740]]
  const {page,find,finish} = await openPage(browser,{reducedMotion:"reduce"})
  const appPages = ["projects","projects/Ondra","projects/Serica","projects/Xael","github","github/repos",
    "about","mail","settings","calendar","wallpapers","system","terminal","tour/Ondra","tour/Serica","tour/Xael"]
  const failures = []
  for (const [width,height] of sizes) {
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>document.querySelector("#root").offsetWidth===w,width)
    const measurements = await page.evaluate(async urls=>{
      const result = []
      function measure(root,label) {
        if (!root) {result.push(label+" missing");return}
        const {left,top,right,bottom} = root.getBoundingClientRect()
        if (left < -2 || right>innerWidth+2 || top < -2 || bottom > innerHeight+2) result.push(label+" outside")
        for(const node of [root,...root.querySelectorAll("*")]) {
          if (node.clientWidth<1 || node.classList.contains("sr-only") || node.matches("pre,input,textarea,code")) continue
          const style = getComputedStyle(node)
          if (node.scrollWidth>node.clientWidth+3 && ["auto","scroll"].includes(style.overflowX)) {
            result.push(label+" horizontal overflow "+node.className+" "+(node.scrollWidth-node.clientWidth))
          }
        }
      }
      const nav = async path=>{
        location.hash = path ? "#/"+path : ""
        await new Promise(ok=>window.addEventListener("hashchange",ok,{once:true}))
      }
      if (location.hash) await nav("")
      measure(document.querySelector("#desktop"),"desktop")
      const dock = document.querySelector(".dock").getBoundingClientRect()
      if (dock.left<0 || dock.right>innerWidth) result.push("dock outside")
      const bar = document.querySelector(".menubar")
      if (bar.scrollWidth>bar.clientWidth+1) result.push("menu outside")
      for(const path of urls) {
        await nav(path)
        measure(document.querySelector(path.startsWith("tour") ? ".tour[open]":".window.front"),path)
      }
      await nav("")
      return result
    },appPages)
    if (measurements.length) failures.push({width,height,measurements})
    await find(".profile-widget").waitFor()
  }
  assert.deepEqual(failures,[])
  return {sizes,...await finish()}
}

async function settings(browser) {
  const {page,find,click,press,finish} = await openPage(browser,{viewport:{width:1600,height:900}})
  const root = find("html")
  const settle = () => page.waitForTimeout(380)
  const pane = id => click(`.settings-list [data-settings-section="${id}"]`)
  const value = (selector, next) => find(selector).evaluate((el,v)=>{el.value=String(v); el.dispatchEvent(new Event("input",{bubbles:true}))},next)
  assert.equal(await root.getAttribute("data-glass"),"clear")
  const dockIcon = () => find("[data-dock=launcher]").evaluate(el=>el.getBoundingClientRect().width)
  assert.ok(Math.abs(await dockIcon()-52)<.6)
  await click("[data-dock=settings]")
  await find(".win-settings").waitFor()
  await page.waitForFunction(()=>{
    const r = document.querySelector(".win-settings")?.getBoundingClientRect()
    return r && Math.abs(r.width-740)<.2 && Math.abs(r.height-580)<.2
  })
  const m = await page.evaluate(()=>{
    const win = document.querySelector(".win-settings").getBoundingClientRect()
    const nav = document.querySelector(".win-settings .settings-nav").getBoundingClientRect()
    const row = document.querySelector(".settings-list button").getBoundingClientRect()
    const h2 = document.querySelector(".win-settings .titlebar h2")
    return {
      win:[win.width,win.height], nav:nav.width, row:row.height, title:h2.textContent,
      titleSize:getComputedStyle(h2).fontSize, titleLeft:h2.getBoundingClientRect().left-win.left,
      back:document.querySelector('.win-settings [data-history="back"]').disabled,
      forward:document.querySelector('.win-settings [data-history="forward"]').disabled,
      glass:document.querySelector(".win-settings [data-glass]").value,
      slides:document.querySelectorAll(".win-settings .gp-slide").length,
      dots:document.querySelectorAll(".win-settings [data-gp-dot]").length,
      presets:document.querySelectorAll(".win-settings [data-preset]").length
    }
  })
  assert.ok(Math.abs(m.win[0]-740)<.2 && Math.abs(m.win[1]-580)<.2,JSON.stringify(m.win))
  assert.ok(Math.abs(m.nav-231.5)<.1)
  assert.ok(Math.abs(m.row-37)<.1)
  assert.equal(m.title,"外观")
  assert.equal(m.titleSize,"16px")
  assert.ok(Math.abs(m.titleLeft-323.5)<.3)
  assert.ok(m.back && m.forward)
  assert.equal(m.glass,"0")
  assert.equal(m.slides,4)
  assert.equal(m.dots,4)
  assert.equal(m.presets,9)
  // Dark tokens sampled from the macOS 27.3 System Settings window.
  await page.emulateMedia({colorScheme:"dark"})
  await find('html[data-theme="dark"]').waitFor()
  // Active window: the selected sidebar row uses the accent colour, like macOS 27.
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.settings-list button[aria-current="true"]')).backgroundColor==="rgb(0, 122, 255)")
  const dark = await page.evaluate(()=>{
    const css = selector => getComputedStyle(document.querySelector(selector))
    return {
      selected:css('.settings-list button[aria-current="true"]').backgroundColor,
      canvas:css('.win-settings').backgroundColor,
      sidebar:css('.settings-nav').backgroundColor,
      card:css('.setting-group').backgroundColor
    }
  })
  assert.deepEqual(dark,{
    selected:"rgb(0, 122, 255)", canvas:"rgb(36, 35, 36)",
    sidebar:"rgb(40, 39, 41)", card:"rgb(43, 42, 43)"
  })
  await page.emulateMedia({colorScheme:"light"})
  await find('html[data-theme="light"]').waitFor()
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.settings-list button[aria-current="true"]')).backgroundColor==="rgb(0, 122, 255)")
  // Inactive window: the selection falls back to grey, and returns to accent on focus.
  await click("[data-dock=terminal]")
  await find(".win-terminal").waitFor()
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.settings-list button[aria-current="true"]')).backgroundColor==="rgb(209, 209, 214)")
  await click(".win-terminal [data-op=close]")
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.settings-list button[aria-current="true"]')).backgroundColor==="rgb(0, 122, 255)")
  await page.waitForTimeout(320)
  const lightSettings = await page.evaluate(()=>{
    const css = selector => getComputedStyle(document.querySelector(selector))
    return {
      canvas:css('.win-settings').backgroundColor,
      sidebar:css('.settings-nav').backgroundColor,
      card:css('.setting-group').backgroundColor,
      search:css('.win-settings .settings-search').backgroundColor
    }
  })
  assert.deepEqual(lightSettings,{
    canvas:"rgb(255, 255, 255)", sidebar:"rgb(237, 237, 238)",
    card:"rgb(247, 247, 247)", search:"rgba(0, 0, 0, 0.035)"
  })
  // Toolbar history and pane switching.
  await pane("desktop")
  assert.equal(await find(".win-settings .titlebar h2").textContent(),"桌面与程序坞")
  assert.equal(await find('.win-settings [data-history="back"]').isDisabled(),false)
  await click('.win-settings [data-history="back"]')
  assert.equal(await find(".win-settings .titlebar h2").textContent(),"外观")
  await click('.win-settings [data-history="forward"]')
  assert.equal(await find(".win-settings .titlebar h2").textContent(),"桌面与程序坞")
  await pane("appearance")
  // Appearance: carousel, accent, marker, icon style, glass tint, window options.
  await click('.win-settings [data-gp-dot="2"]')
  assert.equal(await find(".win-settings .glass-preview").evaluate(el=>el.style.getPropertyValue("--slide")),"2")
  await click('.win-settings [data-accent-choice="purple"]')
  assert.equal(await root.getAttribute("data-accent"),"purple")
  await find('.win-settings select[data-pref="marker"]').selectOption("yellow")
  assert.equal(await root.getAttribute("data-marker"),"yellow")
  await click('.win-settings [data-icon-style-choice="dark"]')
  assert.equal(await root.getAttribute("data-icon-style"),"dark")
  await value(".win-settings [data-glass]",50)
  assert.equal(await root.getAttribute("data-glass"),"balanced")
  await value(".win-settings [data-glass]",100)
  assert.equal(await root.getAttribute("data-glass"),"opaque")
  await value(".win-settings [data-glass]",0)
  assert.equal(await root.getAttribute("data-glass"),"clear")
  await find('.win-settings select[data-pref="sidebarIcons"]').selectOption("large")
  await page.waitForFunction(()=>Math.abs(document.querySelector(".settings-nav .nav-icon").getBoundingClientRect().width-26)<.6)
  assert.ok(Math.abs(await find(".settings-nav .nav-icon").first().evaluate(el=>el.getBoundingClientRect().width)-26)<.6)
  await click('[data-toggle="wallTint"]')
  assert.equal(await root.getAttribute("data-window-tint"),"off")
  await find('.win-settings select[data-pref="scrollbars"]').selectOption("auto")
  assert.equal(await root.getAttribute("data-scrollbars"),"auto")
  // The bottom of Appearance links to the Wallpaper pane.
  assert.equal(await find(".win-settings .wall-jump [data-wall-current]").textContent(),"金门海峡")
  await click(".win-settings .wall-jump")
  assert.equal(await find(".win-settings .titlebar h2").textContent(),"墙纸")
  await pane("appearance")
  // Dock: size, magnification, auto-hide, position, indicators, bounce, minimize.
  await pane("desktop")
  await value(".win-settings [data-dock-size]",1)
  await page.waitForTimeout(120)
  assert.ok(Math.abs(await dockIcon()-76)<1)
  await value(".win-settings [data-dock-size]",0.4286)
  await page.waitForTimeout(120)
  const box = await find("[data-dock=settings]").boundingBox()
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.waitForFunction(()=>Number(document.querySelector("[data-dock=settings]").style.getPropertyValue("--zoom"))>1.9)
  await page.mouse.move(1,400)
  await click('[data-toggle="dockAutoHide"]')
  const dockY = () => find(".dock").evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el).transform).m42)
  await page.waitForFunction(()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".dock")).transform).m42>99)
  await page.mouse.move(800,898)
  await settle()
  assert.equal(await find(".dock").evaluate(el=>el.classList.contains("peek")),true)
  await page.waitForFunction(()=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".dock")).transform).m42)<1)
  assert.ok(Math.abs(await dockY())<1)
  await page.mouse.move(800,400)
  await settle()
  await click('[data-toggle="dockAutoHide"]')
  await find('.win-settings select[data-pref="dockPosition"]').selectOption("left")
  await settle()
  const left = await page.evaluate(()=>{
    const dock = document.querySelector(".dock").getBoundingClientRect()
    return { dir:getComputedStyle(document.querySelector(".dock")).flexDirection, left:dock.left, top:dock.top, bottom:dock.bottom, winLeft:parseFloat(getComputedStyle(document.querySelector("#windows")).left) }
  })
  assert.equal(left.dir,"column")
  assert.ok(left.left<20 && left.top>=0 && left.bottom<=900 && left.winLeft>100)
  await find('.win-settings select[data-pref="dockPosition"]').selectOption("bottom")
  await settle()
  await click('[data-toggle="indicators"]')
  assert.equal(await find('[data-dock="settings"] > i').evaluate(el=>getComputedStyle(el).display),"none")
  await click('[data-toggle="indicators"]')
  await click('[data-toggle="bounce"]')
  await click("[data-dock=about]")
  await page.waitForTimeout(60)
  const noBounce = await find("[data-dock=about] .app-icon").evaluate(el=>el.getAnimations().filter(a=>a.effect?.getKeyframes?.().some(k=>String(k.transform||"").includes("-18px"))).length)
  await click(".win-about [data-op=close]")
  await page.waitForTimeout(300)
  await click('[data-toggle="bounce"]')
  await click("[data-dock=terminal]")
  await page.waitForTimeout(60)
  const bounced = await find("[data-dock=terminal] .app-icon").evaluate(el=>el.getAnimations().filter(a=>a.effect?.getKeyframes?.().some(k=>String(k.transform||"").includes("-18px"))).length)
  assert.equal(noBounce,0)
  assert.ok(bounced>0)
  await click(".win-terminal [data-op=close]")
  await page.waitForTimeout(300)
  await click("[data-dock=calendar]")
  await find(".win-calendar").waitFor()
  await page.waitForFunction(()=>[...document.querySelectorAll(".window")].every(el=>!el.getAnimations().length))
  const genie = await page.evaluate(()=>{
    const win = document.querySelector(".win-calendar")
    win.querySelector("[data-op=min]").click()
    const frames = win.getAnimations()[0]?.effect?.getKeyframes?.() || []
    return { count:win.getAnimations().length, clip:frames.some(frame=>frame.clipPath && frame.clipPath!=="none") }
  })
  assert.ok(genie.count>=1 && genie.clip)
  await page.waitForTimeout(600)
  await click("[data-dock=calendar]")
  await page.waitForTimeout(500)
  await click(".win-calendar [data-op=close]")
  await page.waitForTimeout(300)
  await find('.win-settings select[data-pref="minimize"]').selectOption("scale")
  await click("[data-dock=calendar]")
  await find(".win-calendar").waitFor()
  await page.waitForFunction(()=>[...document.querySelectorAll(".window")].every(el=>!el.getAnimations().length))
  const scaled = await page.evaluate(()=>{
    const win = document.querySelector(".win-calendar")
    win.querySelector("[data-op=min]").click()
    const frames = win.getAnimations()[0]?.effect?.getKeyframes?.() || []
    return { count:win.getAnimations().length, clip:frames.some(frame=>frame.clipPath && frame.clipPath!=="none") }
  })
  assert.ok(scaled.count>=1 && !scaled.clip)
  await page.waitForTimeout(600)
  await click("[data-dock=calendar]")
  await page.waitForTimeout(500)
  await click(".win-calendar [data-op=close]")
  await page.waitForTimeout(300)
  await find('.win-settings select[data-pref="minimize"]').selectOption("genie")
  // Menu bar options.
  await pane("menubar")
  await click('[data-toggle="barBackground"]')
  assert.equal(await root.getAttribute("data-bar"),"show")
  await page.waitForFunction(()=>!getComputedStyle(document.querySelector(".menubar")).backgroundColor.startsWith("rgba(0, 0, 0, 0)"))
  assert.notEqual(await find(".menubar").evaluate(el=>getComputedStyle(el).backgroundColor),"rgba(0, 0, 0, 0)")
  await click('[data-toggle="barBackground"]')
  await click('[data-toggle="menuSearch"]')
  assert.equal(await find('.menubar [data-status="search"]').isHidden(),true)
  await click('[data-toggle="menuSearch"]')
  await click('[data-toggle="menuControl"]')
  assert.equal(await find('.menubar [data-status="control"]').isHidden(),true)
  await click('[data-toggle="menuControl"]')
  await click('[data-toggle="autoHideBar"]')
  await page.waitForFunction(()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".menubar")).transform).m42<-29)
  await page.mouse.move(800,1)
  await settle()
  assert.equal(await find(".menubar").evaluate(el=>el.classList.contains("peek")),true)
  await page.waitForFunction(()=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".menubar")).transform).m42)<1)
  await page.mouse.move(800,300)
  await settle()
  await click('[data-toggle="autoHideBar"]')
  // Wallpaper pane.
  await pane("wallpaper")
  const wall = await page.evaluate(()=>({
    names:[...document.querySelectorAll(".win-settings [data-preset]")].map(b=>b.title),
    headers:[...document.querySelectorAll(".win-settings .wall-section h4")].map(h=>h.textContent.replace(/\s+/g,"")),
    open:!!document.querySelector('.win-settings [data-open="wallpapers"]'),
    scenery:!!document.querySelector('.win-settings [data-settings-section="wallpaper"] [data-action="scenery"]'),
    desc:!!document.querySelector(".win-settings .wall-current-copy > .wall-description")
  }))
  assert.ok(wall.names.includes("红杉") && !wall.names.includes("虹彩"))
  assert.deepEqual(wall.headers,["动态墙纸4","自然景观5"])
  assert.equal(wall.open,false)
  assert.equal(wall.scenery,false)
  await click('.win-settings [data-preset="redwood"]')
  await find(".wallpaper[data-rendered=redwood]").waitFor()
  assert.equal(await root.getAttribute("data-wall"),"redwood")
  assert.equal(await find('.win-settings .settings-page > section[data-settings-section="wallpaper"] [data-wall-current]').textContent(),"红杉")
  await click('.win-settings [data-preset="night"]')
  await page.waitForTimeout(350)
  await find('.win-settings select[data-pref="fit"]').selectOption("fit")
  await page.waitForTimeout(420)
  const fit = await page.evaluate(()=>{
    const canvas = document.querySelector(".wallpaper canvas")
    return { fit:document.documentElement.dataset.fit, w:parseFloat(canvas.style.width), h:parseFloat(canvas.style.height) }
  })
  assert.equal(fit.fit,"fit")
  assert.ok(fit.w<1600 || fit.h<900)
  await find('.win-settings select[data-pref="fit"]').selectOption("fill")
  // Reset from Accessibility.
  await pane("access")
  await click("[data-reset-settings]")
  assert.equal(await root.getAttribute("data-accent"),"multicolor")
  assert.equal(await root.getAttribute("data-glass"),"clear")
  assert.equal(await root.getAttribute("data-dock-pos"),"bottom")
  assert.equal(await find(".win-settings [data-glass]").inputValue(),"0")
  assert.equal(await root.getAttribute("data-dock-autohide"),"off")
  await page.waitForTimeout(350)
  await click(".win-settings [data-op=close]")
  await page.waitForTimeout(350)
  // Control Center modules.
  await click("[data-panel=control]")
  await find(".panel-control").waitFor()
  await page.waitForTimeout(250)
  const cc = await page.evaluate(()=>{
    const panel = document.querySelector(".panel-control")
    return {
      width:panel.getBoundingClientRect().width,
      modules:panel.querySelectorAll(".cc-module").length,
      presets:panel.querySelectorAll("[data-preset]").length,
      scenery:!!panel.querySelector('[data-action="scenery"]'),
      settings:!!panel.querySelector('[data-open="settings"]')
    }
  })
  assert.equal(cc.width,356)
  assert.ok(cc.modules>=7 && cc.presets===9 && cc.scenery && cc.settings)
  await value(".panel-control [data-brightness]",50)
  await page.waitForFunction(()=>Math.abs(parseFloat(getComputedStyle(document.querySelector(".screen-dim")).opacity)-.3)<.02)
  assert.ok(Math.abs(await find(".screen-dim").evaluate(el=>parseFloat(getComputedStyle(el).opacity))-.3)<.02)
  await value(".panel-control [data-brightness]",100)
  await click('.panel-control [data-connect="wifi"]')
  assert.equal(await find('.panel-control [data-connect="wifi"]').getAttribute("aria-pressed"),"false")
  await click('.panel-control [data-connect="wifi"]')
  await value(".panel-control [data-glass]",70)
  assert.equal(await root.getAttribute("data-glass"),"opaque")
  await value(".panel-control [data-glass]",0)
  await click('.panel-control [data-action="scenery"]')
  await find("dialog.observation[open]").waitFor()
  await press("Escape")
  await page.waitForTimeout(200)
  await click("[data-panel=control]")
  await click(".panel-control [data-appearance=dark]")
  assert.equal(await root.getAttribute("data-theme"),"dark")
  await click(".panel-control [data-appearance=light]")
  await press("Escape")
  await page.waitForTimeout(250)
  // Standalone wallpaper browser window.
  await click("[data-dock=wallpapers]")
  await find(".win-wallpapers").waitFor()
  await page.waitForFunction(()=>{
    const r = document.querySelector(".win-wallpapers")?.getBoundingClientRect()
    return r && Math.abs(r.width-740)<1 && Math.abs(r.height-580)<1
  })
  const ww = await page.evaluate(()=>{
    const win = document.querySelector(".win-wallpapers").getBoundingClientRect()
    const h2 = document.querySelector(".win-wallpapers .titlebar h2")
    const title = h2.getBoundingClientRect()
    const lights = document.querySelector(".win-wallpapers .lights").getBoundingClientRect()
    return {
      title:h2.textContent, size:getComputedStyle(h2).fontSize,
      centered:Math.abs(title.left+title.width/2-(win.left+win.width/2)),
      overlap:title.left<lights.right,
      scenery:!!document.querySelector(".win-wallpapers .scenery-page"),
      presets:document.querySelectorAll(".win-wallpapers [data-preset]").length,
      button:!!document.querySelector('.win-wallpapers [data-action="scenery"]')
    }
  })
  assert.equal(ww.title,"墙纸")
  assert.equal(ww.size,"15px")
  assert.ok(ww.centered<2 && !ww.overlap)
  assert.ok(ww.scenery)
  assert.equal(ww.presets,9)
  assert.equal(ww.button,false)
  const result = await finish()
  // Legacy saved preferences: 虹彩 → 红杉 and old glass scale still apply.
  const legacy = await openPage(browser,{viewport:{width:1600,height:900}},served,()=>{
    localStorage.setItem("ntars.taycho.desktop.v1",JSON.stringify({wall:"iridescence",glass:65,theme:"dark"}))
  })
  const compat = await legacy.page.evaluate(()=>({
    wall:document.documentElement.dataset.wall,
    glass:document.documentElement.dataset.glass,
    theme:document.documentElement.dataset.theme,
    level:document.documentElement.style.getPropertyValue("--glass-level")
  }))
  assert.deepEqual(compat,{wall:"redwood",glass:"balanced",theme:"dark",level:"0.65"})
  await legacy.finish()
  return result
}


async function polish(browser) {
  const {page,find,click,press,finish} = await openPage(browser,{viewport:{width:1600,height:900}})
  const root = find("html")
  const settleWindows = () => page.waitForFunction(()=>[...document.querySelectorAll(".window")].every(el=>!el.getAnimations().length))
  const dockTransform = () => find(".dock").evaluate(el=>{const m=new DOMMatrixReadOnly(getComputedStyle(el).transform); return {x:m.m41,y:m.m42}})
  const dockHidden = async () => {
    await page.waitForFunction(()=>{
      const dock = document.querySelector(".dock")
      const m = new DOMMatrixReadOnly(getComputedStyle(dock).transform)
      return !dock.classList.contains("peek") && (document.documentElement.dataset.dockPos === "bottom" ? m.m42 > 95 : Math.abs(m.m41) > 80)
    })
  }
  const zoomValues = () => page.evaluate(()=>[...document.querySelectorAll(".dock button")].map(b=>+b.style.getPropertyValue("--zoom")||0))
  const clearDock = async () => {
    await page.mouse.move(1,400)
    await page.waitForFunction(()=>![...document.querySelectorAll(".dock button")].some(b=>b.style.getPropertyValue("--zoom")))
  }

  // ---- A. squircle icon masks and per-icon material ----
  const icons = await page.evaluate(()=>{
    const cs = (el, pseudo) => getComputedStyle(el, pseudo)
    const list = [...document.querySelectorAll(".dock .app-icon")]
    const defs = document.querySelector("#squircle")
    return {
      dock: list.length,
      ids: document.querySelectorAll("#squircle").length,
      units: defs?.getAttribute("clipPathUnits"),
      path: defs?.querySelector("path")?.getAttribute("d") || "",
      varMask: cs(document.documentElement).getPropertyValue("--squircle-mask").trim(),
      clips: list.map(el=>cs(el).clipPath),
      projectClips: [...document.querySelectorAll(".project-icon")].map(el=>cs(el).clipPath),
      avatarClip: cs(document.querySelector(".profile-widget .avatar")).clipPath,
      filters: list.map(el=>cs(el).filter),
      shadows: list.map(el=>cs(el).boxShadow),
      fontSize: list.map(el=>cs(el).fontSize),
      afterContent: list.map(el=>cs(el,"::after").content),
      afterBg: list.map(el=>cs(el,"::after").backgroundImage),
      gear: list.filter(el=>el.classList.contains("ic-settings")).map(el=>el.querySelectorAll("svg path, svg circle").length)
    }
  })
  assert.equal(icons.dock,9)
  assert.equal(icons.ids,1)
  assert.equal(icons.units,"objectBoundingBox")
  assert.match(icons.path,/^M[\d.]+ [\d.]+(?:L[\d.]+ [\d.]+){40,}Z$/)
  assert.match(icons.varMask,/squircle/)
  for (const clip of [...icons.clips,...icons.projectClips,icons.avatarClip]) assert.ok(clip.includes("squircle"),clip)
  for (const filter of icons.filters) assert.ok(filter.includes("drop-shadow"),filter)
  for (const shadow of icons.shadows) {
    const layers = shadow.split(/,(?=\s*rgba?\()/).map(part=>part.trim())
    assert.ok(layers.length>=2 && layers.every(part=>part.endsWith("inset")),shadow)
  }
  for (const content of icons.afterContent) assert.ok(content==="none"||content==="normal",content)
  for (const bg of icons.afterBg) assert.equal(bg,"none")
  for (const size of icons.fontSize) assert.equal(size,"52px")
  assert.ok(icons.gear.every(n=>n>=7),"Settings gear should be drawn as vector metalwork")

  // ---- B. Dock proportions across desktop viewports ----
  for (const [width,height] of [[1600,900],[1920,1080],[1440,900],[1280,720],[1024,768],[768,1024]]) {
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>document.querySelector("#root").offsetWidth===w,width)
    await page.mouse.move(1,200)
    const d = await page.evaluate(()=>{
      const dock = document.querySelector(".dock"), r = dock.getBoundingClientRect()
      const cs = getComputedStyle(dock)
      const icon = dock.querySelector(".app-icon").getBoundingClientRect()
      return {icon:icon.width,height:r.height,bottom:innerHeight-r.bottom,radius:cs.borderTopLeftRadius,gap:cs.columnGap,
        padding:[cs.paddingTop,cs.paddingRight,cs.paddingBottom,cs.paddingLeft],overflow:r.left<0||r.right>innerWidth||r.top<0}
    })
    assert.ok(Math.abs(d.icon-52)<.05,`${width}×${height} icon ${d.icon}`)
    assert.ok(Math.abs(d.height-84)<.15,`${width}×${height} dock height ${d.height}`)
    assert.ok(Math.abs(d.bottom-6)<.15,`${width}×${height} bottom ${d.bottom}`)
    assert.equal(d.radius,"34px")
    assert.equal(d.gap,"16px")
    assert.deepEqual(d.padding,["17px","15px","15px","15px"])
    assert.equal(d.overflow,false)
  }
  await page.setViewportSize({width:1600,height:900})
  await page.waitForFunction(()=>innerWidth===1600)

  // ---- B. Menu bar, traffic lights, window radius/shadow ----
  const bar = await page.evaluate(()=>{
    const el = document.querySelector(".menubar"), r = el.getBoundingClientRect(), cs = getComputedStyle(el)
    const time = el.querySelector(".status-time").getBoundingClientRect()
    const center = r.top + r.height/2
    return {
      height:r.height, fontSize:cs.fontSize, paddingRight:cs.paddingRight, rightGap:innerWidth-time.right,
      status:[...el.querySelectorAll(".status > *")].filter(n=>!n.hidden&&n.offsetWidth).map(n=>{const b=n.getBoundingClientRect();return b.top+b.height/2}),
      icons:[...el.querySelectorAll(".status svg")].map(n=>{const b=n.getBoundingClientRect();return b.top+b.height/2}),
      center
    }
  })
  assert.ok(Math.abs(bar.height-30)<.1)
  assert.equal(bar.fontSize,"13.5px")
  assert.ok(Math.abs(parseFloat(bar.paddingRight)-18)<.1)
  assert.ok(bar.rightGap>=18&&bar.rightGap<=22,"menu bar right gap "+bar.rightGap)
  for (const y of [...bar.status,...bar.icons]) assert.ok(Math.abs(y-bar.center)<1.2,"status item vertical center "+y)

  await click("[data-dock=settings]")
  await find(".win-settings").waitFor()
  await settleWindows()
  await click('.settings-list [data-settings-section="desktop"]')
  await page.waitForTimeout(80)
  const chrome = await page.evaluate(()=>{
    const win = document.querySelector(".win-settings"), wr = win.getBoundingClientRect()
    const title = win.querySelector(".titlebar").getBoundingClientRect()
    const lights = [...win.querySelectorAll(".lights button")].map(b=>{
      const r = b.getBoundingClientRect(), around = getComputedStyle(b,"::before")
      return {x:r.left+r.width/2,y:r.top+r.height/2,w:parseFloat(around.width),h:parseFloat(around.height)}
    })
    const cs = getComputedStyle(win)
    const row = win.querySelector("[data-toggle=dockAutoHide]"), rowRect = row.getBoundingClientRect()
    const track = row.querySelector("i").getBoundingClientRect()
    const knob = getComputedStyle(row.querySelector("i"),"::before")
    const search = win.querySelector(".settings-search").getBoundingClientRect()
    return {
      radius:parseFloat(cs.borderTopLeftRadius), shadow:cs.boxShadow, outline:cs.outlineColor, outlineWidth:cs.outlineWidth,
      titlebar:title.height, lights, origin:[wr.left,wr.top],
      row:rowRect.height, switchSize:[track.width,track.height], knob:[parseFloat(knob.width),parseFloat(knob.height)],
      search:search.height, searchBg:getComputedStyle(win.querySelector(".settings-search")).backgroundColor
    }
  })
  assert.equal(chrome.radius,15)
  assert.ok(chrome.shadow!=="none" && (chrome.shadow.match(/rgb/g)||[]).length>=3,chrome.shadow)
  assert.ok(!chrome.outline.includes("10, 124, 255") && parseFloat(chrome.outlineWidth)<=1,chrome.outline+" "+chrome.outlineWidth)
  assert.ok(Math.abs(chrome.titlebar-52)<.1)
  assert.ok(chrome.lights.every(l=>Math.abs(l.w-13)<.05&&Math.abs(l.h-13)<.05),JSON.stringify(chrome.lights))
  for (let i=1;i<chrome.lights.length;i++) assert.ok(Math.abs(chrome.lights[i].x-chrome.lights[i-1].x-23)<.1)
  assert.ok(Math.abs(chrome.lights[0].x-chrome.origin[0]-24.5)<2,"first light x "+(chrome.lights[0].x-chrome.origin[0]))
  assert.ok(Math.abs(chrome.lights[0].y-chrome.origin[1]-26)<1.2,"settings light y "+(chrome.lights[0].y-chrome.origin[1]))
  assert.ok(Math.abs(chrome.row-37)<.6,"setting row "+chrome.row)
  assert.ok(Math.abs(chrome.switchSize[0]-35)<.1&&Math.abs(chrome.switchSize[1]-20)<.1,JSON.stringify(chrome.switchSize))
  assert.ok(Math.abs(chrome.knob[0]-16)<.1&&Math.abs(chrome.knob[1]-16)<.1,JSON.stringify(chrome.knob))
  assert.ok(Math.abs(chrome.search-30)<.1,"search height "+chrome.search)
  assert.equal(chrome.searchBg,"rgba(0, 0, 0, 0.035)")
  await page.emulateMedia({colorScheme:"dark"})
  await find('html[data-theme="dark"]').waitFor()
  await page.waitForFunction(()=>getComputedStyle(document.querySelector(".win-settings .settings-search")).backgroundColor==="rgba(255, 255, 255, 0.18)")
  await page.emulateMedia({colorScheme:"light"})
  await find('html[data-theme="light"]').waitFor()

  // ---- C. Dock positions (left / right) with vertical magnification ----
  const positionReport = {}
  for (const pos of ["left","right"]) {
    await find('.win-settings select[data-pref="dockPosition"]').selectOption(pos)
    await page.waitForFunction(()=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".dock")).transform).m41)<.5)
    await page.mouse.move(800,400)
    const dockInfo = await page.evaluate(()=>{
      const dock = document.querySelector(".dock"), r = dock.getBoundingClientRect(), cs = getComputedStyle(dock)
      const host = document.querySelector("#windows").getBoundingClientRect()
      return {dir:cs.flexDirection,left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,hostLeft:host.left,hostRight:innerWidth-host.right}
    })
    assert.equal(dockInfo.dir,"column")
    if (pos === "left") {
      assert.ok(dockInfo.left<20 && dockInfo.top>=0 && dockInfo.bottom<=900 && dockInfo.hostLeft>100,JSON.stringify(dockInfo))
    } else {
      assert.ok(dockInfo.right>1580 && dockInfo.top>=0 && dockInfo.bottom<=900 && dockInfo.hostRight>100,JSON.stringify(dockInfo))
    }
    const icon = await find("[data-dock=mail]").boundingBox()
    await page.mouse.move(icon.x+icon.width/2,icon.y+icon.height/2)
    await page.waitForFunction(()=>{
      const b = document.querySelector("[data-dock=mail]")
      return Number(b.style.getPropertyValue("--zoom"))>1.9 && b.querySelector(".app-icon").getBoundingClientRect().width>100
    })
    const vertical = await page.evaluate(()=>{
      const b = document.querySelector("[data-dock=mail]"), dock = document.querySelector(".dock")
      const r = b.querySelector(".app-icon").getBoundingClientRect()
      return {zoom:+b.style.getPropertyValue("--zoom"),lift:b.style.getPropertyValue("--lift"),spread:parseFloat(b.style.getPropertyValue("--spread")),width:r.width,grow:parseFloat(dock.style.getPropertyValue("--dock-grow")),dockW:dock.getBoundingClientRect().width}
    })
    assert.ok(vertical.width>100&&vertical.width<103,"vertical magnified tile "+vertical.width)
    assert.equal(vertical.lift,"0.00px")
    if (pos === "left") assert.ok(vertical.spread>0,JSON.stringify(vertical))
    else assert.ok(vertical.spread<0,JSON.stringify(vertical))
    assert.ok(vertical.grow>20 && Math.abs(vertical.dockW-(pos==="left"?82:82)-vertical.grow)<1.5,JSON.stringify(vertical))
    positionReport[pos] = {width:Math.round(vertical.width),grow:Math.round(vertical.grow)}
    await clearDock()
  }
  await find('.win-settings select[data-pref="dockPosition"]').selectOption("bottom")
  await page.waitForFunction(()=>{
    const m = new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".dock")).transform)
    return Math.abs(m.m42)<.5 && Math.abs(m.m41+317)<1
  })

  // ---- C. Auto-hide: edge reveal, grace zone, delayed hide ----
  await click('[data-toggle="dockAutoHide"]')
  assert.equal(await root.getAttribute("data-dock-autohide"),"on")
  await click(".win-settings [data-op=close]")
  await page.waitForTimeout(320)
  await page.mouse.move(800,400)
  await dockHidden()
  assert.equal(await find(".dock").evaluate(el=>el.classList.contains("peek")),false)
  const transition = await find(".dock").evaluate(el=>getComputedStyle(el).transition)
  assert.ok(transition.includes("transform") && transition.includes("0.26s"),transition)
  // Enter from the screen edge and keep moving into the revealed dock area.
  await page.mouse.move(800,899)
  await page.mouse.move(800,850)
  await page.waitForFunction(()=>document.querySelector(".dock").classList.contains("peek") && Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".dock")).transform).m42)<1)
  await page.waitForTimeout(320)
  assert.ok(Math.abs((await dockTransform()).y)<1,"Dock stays revealed while pointer is in its grace zone")
  await page.mouse.move(800,620)
  await page.waitForTimeout(70)
  assert.equal(await find(".dock").evaluate(el=>el.classList.contains("peek")),true,"Dock hides after a short grace delay")
  await dockHidden()
  // Left edge auto-hide, then disable it again.
  await page.mouse.move(800,899)
  await page.waitForFunction(()=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".dock")).transform).m42)<1)
  await click("[data-dock=settings]")
  await find(".win-settings").waitFor()
  await settleWindows()
  await click('.settings-list [data-settings-section="desktop"]')
  await find('.win-settings select[data-pref="dockPosition"]').selectOption("left")
  await page.waitForFunction(()=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".dock")).transform).m42+317)<1)
  await click(".win-settings [data-op=close]")
  await page.waitForTimeout(320)
  await page.mouse.move(800,400)
  await dockHidden()
  await page.mouse.move(3,450)
  await page.mouse.move(52,450)
  await page.waitForFunction(()=>document.querySelector(".dock").classList.contains("peek") && Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".dock")).transform).m41)<1)
  await page.waitForTimeout(320)
  assert.ok(Math.abs((await dockTransform()).x)<1,"Left Dock stays revealed while pointer is inside")
  await page.mouse.move(800,450)
  await dockHidden()
  await page.mouse.move(3,450)
  await page.waitForFunction(()=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".dock")).transform).m41)<1)
  await click("[data-dock=settings]")
  await find(".win-settings").waitFor()
  await settleWindows()
  await click('.settings-list [data-settings-section="desktop"]')
  await find('.win-settings select[data-pref="dockPosition"]').selectOption("bottom")
  await click('[data-toggle="dockAutoHide"]')
  assert.equal(await root.getAttribute("data-dock-autohide"),"off")
  await click(".win-settings [data-op=close]")
  await page.waitForTimeout(320)
  await page.mouse.move(1,400)

  // ---- C. Magnification: 102pt peak, smooth neighbours, 1px continuity ----
  const centers = await page.evaluate(()=>[...document.querySelectorAll(".dock button")].map(b=>{const r=b.getBoundingClientRect();return r.left+r.width/2}))
  const dockBox = await find(".dock").boundingBox()
  const pointerY = dockBox.y + 17 + 26
  await page.mouse.move(centers[4],pointerY)
  await page.waitForFunction(()=>{
    const b = document.querySelectorAll(".dock button")[4]
    return Number(b.style.getPropertyValue("--zoom"))>1.9 && b.querySelector(".app-icon").getBoundingClientRect().width>100
  })
  const peak = await page.evaluate(()=>[...document.querySelectorAll(".dock button")].map(b=>{
    const icon = b.querySelector(".app-icon").getBoundingClientRect()
    return {w:icon.width,z:+b.style.getPropertyValue("--zoom"),cx:icon.x+icon.width/2}
  }))
  assert.ok(peak[4].w>101&&peak[4].w<102.4,"magnified tile "+peak[4].w)
  assert.ok(peak[3].z>1.4&&peak[5].z>1.4,"adjacent neighbours should grow smoothly "+JSON.stringify(peak.map(p=>p.z)))
  assert.ok(peak[2].z>1&&peak[6].z>1,"second neighbours should ease in")
  assert.ok(Math.abs(peak[0].z-1)<.001&&Math.abs(peak[8].z-1)<.001,"far icons stay at rest")
  assert.ok(Math.abs(peak[3].cx-centers[3]-0)<6 && peak[3].w<90,"neighbour artwork follows the cursor")
  await page.mouse.move(centers[4]+20,pointerY)
  await page.waitForTimeout(150)
  const near1 = await zoomValues()
  await page.mouse.move(centers[4]+21,pointerY)
  await page.waitForTimeout(150)
  const near2 = await zoomValues()
  assert.ok(Math.max(...near1.map((v,i)=>Math.abs(v-near2[i])))<.08,"1px pointer move should not jump")
  await clearDock()
  await page.waitForFunction(()=>[...document.querySelectorAll(".dock button")].every(b=>b.querySelector(".app-icon").getBoundingClientRect().width<52.1))

  // ---- C. Bounce, genie funnel and reduced motion ----
  await click("[data-dock=about]")
  await find(".win-about").waitFor()
  const bounce = await find("[data-dock=about] .app-icon").evaluate(el=>{
    const a = el.getAnimations().find(x=>String(x.effect?.getKeyframes?.().map(k=>k.transform).join(" ")).includes("-18px"))
    return a ? {duration:a.effect.getTiming().duration,frames:a.effect.getKeyframes().length} : null
  })
  assert.ok(bounce && bounce.duration===640 && bounce.frames>=4,JSON.stringify(bounce))
  await click(".win-about [data-op=close]")
  await page.waitForTimeout(250)

  await click("[data-dock=terminal]")
  await find(".win-terminal").waitFor()
  await settleWindows()
  const normalChrome = await page.evaluate(()=>{
    const win = document.querySelector(".win-terminal"), wr = win.getBoundingClientRect()
    const title = win.querySelector(".titlebar").getBoundingClientRect()
    const lights = [...win.querySelectorAll(".lights button")].map(b=>{
      const r = b.getBoundingClientRect(), dot = getComputedStyle(b,"::before")
      return {x:r.left+r.width/2,y:r.top+r.height/2,w:parseFloat(dot.width),h:parseFloat(dot.height)}
    })
    return {titlebar:title.height,radius:parseFloat(getComputedStyle(win).borderTopLeftRadius),lights,origin:[wr.left,wr.top]}
  })
  assert.ok(Math.abs(normalChrome.titlebar-38)<.1)
  assert.equal(normalChrome.radius,15)
  assert.ok(normalChrome.lights.every(l=>Math.abs(l.w-13)<.05&&Math.abs(l.h-13)<.05))
  for (let i=1;i<normalChrome.lights.length;i++) assert.ok(Math.abs(normalChrome.lights[i].x-normalChrome.lights[i-1].x-23)<.1)
  assert.ok(Math.abs(normalChrome.lights[0].x-normalChrome.origin[0]-23.5)<2,"titlebar light x "+(normalChrome.lights[0].x-normalChrome.origin[0]))
  assert.ok(Math.abs(normalChrome.lights[0].y-normalChrome.origin[1]-19)<1.1,"titlebar light y "+(normalChrome.lights[0].y-normalChrome.origin[1]))
  const genie = await page.evaluate(()=>{
    const win = document.querySelector(".win-terminal")
    win.querySelector("[data-op=min]").click()
    const a = win.getAnimations()[0]
    a.pause()
    a.currentTime = Number(a.effect.getTiming().duration) * .5
    const style = getComputedStyle(win)
    const clip = style.clipPath, opacity = parseFloat(style.opacity)
    a.cancel()
    win.dataset.departing && delete win.dataset.departing
    return {clip,opacity}
  })
  const shape = genie.clip.match(/polygon\(([^)]+)\)/)
  assert.ok(shape,"genie uses a polygon clip")
  const points = shape[1].split(",").map(p=>p.trim().split(/\s+/).map(v=>parseFloat(v)))
  assert.ok(points.length>=8,"genie funnel uses curved sides: "+points.length)
  const topInset = Math.min(...points.filter(p=>p[1]===0).map(p=>p[0]))
  const bottomInset = Math.min(...points.filter(p=>p[1]===100).map(p=>p[0]))
  assert.ok(topInset>2 && bottomInset>topInset+5,`funnel narrows toward the Dock: top ${topInset} bottom ${bottomInset}`)
  assert.ok(genie.opacity<1 && genie.opacity>0,"genie fades mid-flight")
  await page.evaluate(()=>document.querySelector(".win-terminal").remove())

  await page.emulateMedia({reducedMotion:"reduce"})
  await find('html[data-motion="reduce"]').waitFor()
  await page.mouse.move(centers[2],pointerY)
  await page.waitForTimeout(180)
  assert.equal(await find(".dock").evaluate(el=>el.hasAttribute("data-tracking")),false)
  assert.ok((await zoomValues()).every(v=>v===0))
  await click("[data-dock=calendar]")
  await find(".win-calendar").waitFor()
  assert.equal(await find("[data-dock=calendar] .app-icon").evaluate(el=>el.getAnimations().length),0)
  assert.equal(await find(".win-calendar").evaluate(el=>el.getAnimations().length),0)
  await find(".win-calendar").evaluate(el=>el.querySelector("[data-op=min]").click())
  assert.equal(await find(".win-calendar").evaluate(el=>el.getAnimations().length),0)
  assert.ok(await find(".win-calendar").isHidden())
  await page.emulateMedia({reducedMotion:"no-preference"})
  await find('html[data-motion="full"]').waitFor()

  // ---- C. Liquid Glass: tint 0/100 modules + control center ----
  await page.mouse.move(1,400)
  await click("[data-panel=control]")
  await find(".panel-control").waitFor()
  const glassRead = () => page.evaluate(()=>{
    const module = document.querySelector(".panel-control .cc-module"), cs = getComputedStyle(module)
    const dock = getComputedStyle(document.querySelector(".dock"))
    const alpha = value => { const m = value.match(/rgba?\([^)]*?([\d.]+)\)$/); return value.startsWith("rgba") ? parseFloat(m[1]) : 1 }
    return {module:cs.backgroundColor,moduleFilter:cs.backdropFilter||cs.webkitBackdropFilter,dock:dock.backgroundColor,dockAlpha:alpha(dock.backgroundColor)}
  })
  const clearGlass = await glassRead()
  assert.ok(clearGlass.moduleFilter.includes("blur"),clearGlass.moduleFilter)
  await find(".panel-control [data-glass]").evaluate(el=>{el.value="100";el.dispatchEvent(new Event("input",{bubbles:true}))})
  assert.equal(await root.getAttribute("data-glass"),"opaque")
  await page.waitForFunction(previous=>getComputedStyle(document.querySelector(".panel-control .cc-module")).backgroundColor!==previous,clearGlass.module)
  const tintedGlass = await glassRead()
  assert.notEqual(tintedGlass.module,clearGlass.module)
  assert.ok(tintedGlass.dockAlpha>clearGlass.dockAlpha+.2,`${clearGlass.dockAlpha} -> ${tintedGlass.dockAlpha}`)
  await find(".panel-control [data-glass]").evaluate(el=>{el.value="0";el.dispatchEvent(new Event("input",{bubbles:true}))})
  await press("Escape")

  // ---- C. Wallpaper thumbnails: light/dark consistency + redwood ----
  await click("[data-dock=wallpapers]")
  await find(".win-wallpapers").waitFor()
  await settleWindows()
  const lightThumbs = await page.evaluate(()=>[...document.querySelectorAll(".win-wallpapers [data-preset]")].map(b=>b.querySelector(".wall-thumb").style.backgroundImage||getComputedStyle(b.querySelector(".wall-thumb")).backgroundImage))
  assert.equal(lightThumbs.length,9)
  assert.ok(lightThumbs.every(v=>v&&v!=="none"),"all thumbnails have procedural art")
  await page.emulateMedia({colorScheme:"dark"})
  await find('html[data-theme="dark"]').waitFor()
  const darkThumbs = await page.evaluate(()=>[...document.querySelectorAll(".win-wallpapers [data-preset]")].map(b=>getComputedStyle(b.querySelector(".wall-thumb")).backgroundImage))
  const nameIndex = await page.evaluate(()=>[...document.querySelectorAll(".win-wallpapers [data-preset]")].map(b=>b.dataset.preset))
  for (const key of ["celosia","tahoe","redwood","macintosh"]) {
    const i = nameIndex.indexOf(key)
    assert.notEqual(darkThumbs[i],lightThumbs[i],key+" thumbnail should adapt to dark appearance")
  }
  const thumbBox = await find('.win-wallpapers [data-preset="redwood"] .wall-thumb').boundingBox()
  assert.ok(thumbBox.width>60 && thumbBox.height>35)
  const redwood = await find('.win-wallpapers [data-preset="redwood"] .wall-thumb').evaluate(el=>{
    const before = getComputedStyle(el,"::before"), after = getComputedStyle(el,"::after")
    return {before:before.content,after:after.content,afterClip:before.clipPath!=="none"?before.clipPath:after.clipPath}
  })
  assert.equal(redwood.before,'""')
  assert.ok(redwood.afterClip && redwood.afterClip!=="none","redwood thumbnail has canopy and ground layers")
  await click('.win-wallpapers [data-preset="redwood"]')
  await find('.wallpaper[data-rendered=redwood]').waitFor()
  assert.equal(await root.getAttribute("data-wall"),"redwood")
  await page.emulateMedia({colorScheme:"light"})
  await find('html[data-theme="light"]').waitFor()
  await click("[data-dock=wallpapers]")
  await page.waitForTimeout(120)
  await page.mouse.move(1,400)

  // ---- C. No backdrop-filter fallback ----
  const fallback = await openPage(browser,{viewport:{width:1600,height:900}},served,()=>{
    const original = CSS.supports.bind(CSS)
    CSS.supports = (feature,...rest)=>String(feature).includes("backdrop-filter") ? false : original(feature,...rest)
  })
  assert.equal(await fallback.find("html").getAttribute("data-material"),"solid")
  await fallback.click("[data-panel=control]")
  await fallback.find(".panel-control").waitFor()
  const baked = await fallback.page.evaluate(()=>{
    const cs = s => getComputedStyle(document.querySelector(s))
    const filter = el => el.backdropFilter || el.webkitBackdropFilter
    return {
      dock:[cs(".dock").backgroundColor,filter(cs(".dock"))],
      module:[cs(".cc-module").backgroundColor,filter(cs(".cc-module"))],
      panel:filter(cs(".panel-control")),
      widget:filter(cs(".profile-widget")),
      menubar:[cs(".menubar").backgroundColor,filter(cs(".menubar"))]
    }
  })
  assert.equal(baked.dock[1],"none")
  assert.equal(baked.module[1],"none")
  assert.equal(baked.panel,"none")
  assert.equal(baked.widget,"none")
  assert.equal(baked.menubar[1],"none")
  assert.ok(!baked.dock[0].startsWith("rgba("),baked.dock[0])
  assert.ok(!baked.module[0].startsWith("rgba("),baked.module[0])
  assert.notEqual(baked.menubar[0],"rgba(0, 0, 0, 0)")
  await fallback.finish()
  return {positionReport,...await finish()}
}

try {
  for (const [type,engine] of Object.entries(engines)) {
    if (engineName !== "all" && type !== engineName) continue
    if (engineName === "all" && type === "chrome") continue
    const browser = await engine.launch(type === "chrome" || process.env.TAYCHO_CHANNEL === "chrome" ? { channel: "chrome" } : {})
    try {
      console.log(type,browser.version())
      for (const [name,run] of Object.entries(tasks)) {
        if (scenario!=="all" && name!==scenario) continue
        const start = Date.now()
        try {
          const result = await run(browser)
          console.log("PASS",type,name,Date.now()-start+"ms",JSON.stringify(result))
        } catch (error) {
          console.error("FAIL",type,name,error)
          process.exitCode=1
          for (const context of browser.contexts()) await context.close()
        }
      }
    } finally {await browser.close()}
  }
} finally {server.close()}
