"""Run sequential, browser-side Tem regression/stress checks; no server load generation.

Requirements: Python + playwright; Chrome (or pass --channel chromium after installing it).
Run locally:  python scripts/browser-stress.py --report ./browser-qa.json
Run deployed: python scripts/browser-stress.py --url https://wqh-tempest.cn/ --report ./live-qa.json
"""

from __future__ import annotations

import argparse
from collections import Counter
from contextlib import contextmanager
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import time
from urllib.parse import urlsplit
from urllib.request import urlopen

from playwright.sync_api import Browser, Page, expect, sync_playwright


SITE = Path(__file__).resolve().parent.parent
TIMEOUT = 20_000
GPU_NAMES = ("immersive-engine.js", "three.module.js", "webglrenderer.js")
OBSERVER = """() => {
  const tasks = [];
  window.__temQaLongTasks = tasks;
  if (!PerformanceObserver.supportedEntryTypes.includes("longtask")) return;
  new PerformanceObserver(list => {
    for (const item of list.getEntries()) tasks.push(item.duration);
  }).observe({type: "longtask", buffered: true});
}"""
NO_WEBGL = """() => {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
    if (["webgl", "webgl2", "experimental-webgl"].includes(String(kind).toLowerCase())) return null;
    return original.call(this, kind, ...args);
  };
}"""
MEASURE = """() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const resources = performance.getEntriesByType('resource');
  const tasks = window.__temQaLongTasks || [];
  const sum = (items, field) => items.reduce((total, item) => total + (item[field] || 0), 0);
  const round = value => Math.round(value || 0);
  return {
    dom_content_loaded_ms: round(nav?.domContentLoadedEventEnd),
    first_paint_ms: performance.getEntriesByName('first-paint').length ? round(performance.getEntriesByName('first-paint')[0].startTime) : null,
    first_contentful_paint_ms: performance.getEntriesByName('first-contentful-paint').length ? round(performance.getEntriesByName('first-contentful-paint')[0].startTime) : null,
    resource_count: resources.length,
    transferred_bytes: sum(resources, 'transferSize') + (nav?.transferSize || 0),
    decoded_bytes: sum(resources, 'decodedBodySize') + (nav?.decodedBodySize || 0),
    long_tasks: tasks.length,
    longest_task_ms: tasks.length ? round(Math.max(...tasks)) : 0,
  };
}"""
STRESS = """async ({rounds, spacing}) => {
  const deck = document.querySelector('[data-orbit-deck]');
  const modes = [...deck.querySelectorAll('button[data-orbit-mode]')];
  const projects = [...deck.querySelectorAll('button[data-orbit-project]')];
  const projectKey = button => button.dataset.orbitProject;
  const modeKey = button => button.dataset.orbitMode;
  const delay = () => new Promise(resolve => setTimeout(resolve, spacing));
  const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
  let actions = 0;
  const frameDelays = [];
  const multiActive = [];
  function readActive(buttons, key) {
    return buttons.filter(button => button.getAttribute('aria-pressed') === 'true').map(key);
  }
  for (let count = 0; count < rounds; count++) {
    if (deck.dataset.mode !== 'orbit') {
      modes.find(b=>modeKey(b)==='orbit').click();
      await nextFrame();
    }
    const project = projects[count % projects.length];
    if (!project.getClientRects().length) throw new Error('The chart controls must be visible before selection.');
    const projectStart = performance.now();
    project.click();
    actions++;
    await nextFrame();
    frameDelays.push(performance.now() - projectStart);
    const selectedProject = readActive(projects, projectKey);
    if (selectedProject.length !== 1 || selectedProject[0] !== projectKey(project)) {
      multiActive.push({count, type: 'project did not select', actual: selectedProject, expected: projectKey(project)});
    }
    await delay();
    const mode = modes[(count + 1) % modes.length];
    const modeStart = performance.now();
    mode.click();
    actions++;
    await nextFrame();
    frameDelays.push(performance.now() - modeStart);
    const selectedMode = readActive(modes, modeKey);
    if (selectedMode.length !== 1 || selectedMode[0] !== modeKey(mode)) {
      multiActive.push({count, type: 'mode did not select', actual: selectedMode, expected: modeKey(mode)});
    }
    const retainedProject = readActive(projects, projectKey);
    if (retainedProject.length !== 1 || retainedProject[0] !== projectKey(project)) {
      multiActive.push({count, type: 'mode lost the project', actual: retainedProject, expected: projectKey(project)});
    }
    await delay();
  }
  frameDelays.sort((a,b) => a-b);
  return {
    actions, spacing_ms: spacing, p95_action_to_next_raf_ms: +frameDelays[Math.ceil(frameDelays.length*.95)-1].toFixed(1),
    max_action_to_next_raf_ms: +frameDelays.at(-1).toFixed(1), state_errors: multiActive,
    active_project: readActive(projects, projectKey)[0],
    active_mode: readActive(modes, modeKey)[0],
    active_title: deck.querySelector('[data-orbit-title]').textContent.trim(),
  };
}"""


def require(condition, detail):
    if not condition:
        raise AssertionError(detail)


def round_ms(seconds):
    return round(seconds * 1_000, 1)


def origin(url):
    parts = urlsplit(url)
    return parts.scheme, parts.netloc.lower()


@contextmanager
def local_site():
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    url = f"http://127.0.0.1:{port}/"
    env = dict(os.environ, PORT=str(port))
    with subprocess.Popen(
        ["node", str(SITE / "scripts" / "dev-server.mjs")],
        cwd=SITE, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
    ) as server:
        try:
            deadline = time.monotonic() + 8
            while time.monotonic() < deadline and server.poll() is None:
                try:
                    with urlopen(url, timeout=.4):
                        break
                except OSError:
                    time.sleep(.08)
            else:
                raise RuntimeError(f"Tem preview did not start (process exit: {server.poll()}).")
            yield url
        finally:
            if server.poll() is None:
                server.terminate()
                try:
                    server.wait(5)
                except subprocess.TimeoutExpired:
                    server.kill()
                    server.wait()


class Scenario:
    def __init__(self, browser: Browser, url: str, name: str, result: dict,
                 width=1440, height=900, touch=False, reduced=False, js=True,
                 throttle=False, block_webgl=False, strict=True):
        self.result = result
        self.result.update(name=name, viewport=[width, height], reduced_motion=reduced, javascript=js)
        self.url, self.strict = url, strict
        self.context = browser.new_context(
            viewport={"width": width, "height": height},
            is_mobile=touch, has_touch=touch, device_scale_factor=1,
            java_script_enabled=js, reduced_motion="reduce" if reduced else "no-preference",
            service_workers="block",
        )
        self.page = self.context.new_page()
        self.page.set_default_timeout(TIMEOUT)
        self.requests: list[str] = []
        self.failed_requests: list[dict] = []
        self.bad_status: list[dict] = []
        self.page_errors: list[str] = []
        self.page.on("request", lambda request: self.requests.append(request.url))
        self.page.on("requestfailed", self.request_failed)
        self.page.on("response", self.response_seen)
        self.page.on("pageerror", lambda error: self.page_errors.append(str(error)))
        if js:
            self.page.add_init_script(f"({OBSERVER})()")
        if block_webgl:
            self.page.add_init_script(f"({NO_WEBGL})()")
        client = self.context.new_cdp_session(self.page)
        client.send("Network.enable")
        client.send("Network.setCacheDisabled", {"cacheDisabled": True})
        if throttle:
            self.result["throttling"] = {"rtt_ms": 150, "download_kib_s": 200, "upload_kib_s": 75, "cpu_slowdown": 4}
            client.send("Network.emulateNetworkConditions", {
                "offline": False, "latency": 150, "downloadThroughput": 200 * 1024,
                "uploadThroughput": 75 * 1024, "connectionType": "cellular4g",
            })
            client.send("Emulation.setCPUThrottlingRate", {"rate": 4})

    def response_seen(self, response):
        if response.status >= 400 and origin(response.url) == origin(self.url):
            self.bad_status.append({"status": response.status, "url": response.url})

    def request_failed(self, request):
        if origin(request.url) == origin(self.url) and request.failure != "net::ERR_ABORTED":
            self.failed_requests.append({"error": request.failure, "url": request.url})

    def __enter__(self):
        return self

    def __exit__(self, error_type, error, trace):
        self.result["page_errors"] = self.page_errors
        self.result["http_errors"] = self.bad_status
        self.result["request_failures"] = self.failed_requests
        self.result["request_types"] = dict(Counter(
            (Path(urlsplit(url).path).suffix or "document")
            for url in self.requests if origin(url) == origin(self.url)
        ))
        try:
            if error is None and self.strict:
                require(not self.page_errors, f"Browser JavaScript errors: {self.page_errors}")
                require(not self.bad_status, f"Same-origin HTTP errors: {self.bad_status}")
                require(not self.failed_requests, f"Same-origin failed requests: {self.failed_requests}")
        finally:
            self.context.close()

    def goto_home(self):
        response = self.page.goto(self.url, wait_until="domcontentloaded", timeout=45_000)
        require(response and response.ok, f"Homepage HTTP result: {response.status if response else 'none'}")
        self.result["loaded_url"] = self.page.url
        self.result["http_status"] = response.status

    def gpu_requests(self):
        return sorted(set(
            urlsplit(url).path for url in self.requests
            if urlsplit(url).path.endswith(GPU_NAMES) or urlsplit(url).path.endswith(".glb")
        ))

    def audio_requests(self):
        return sorted(set(
            urlsplit(url).path for url in self.requests if "/assets/audio/" in urlsplit(url).path
        ))

    def check_width(self):
        sizes = self.page.evaluate("""() => ({
            viewport: document.documentElement.clientWidth,
            content: document.documentElement.scrollWidth,
        })""")
        self.result.setdefault("width_checks", []).append(sizes)
        require(sizes["content"] <= sizes["viewport"] + 1, f"Horizontal overflow: {sizes}")

    def check_deck_clipping(self, deck):
        sizes = deck.evaluate("""element => {
          const pane = element.getBoundingClientRect();
          const current = element.dataset.mode === 'orbit' ? '[data-orbit-link]' : '[data-feature-id]';
          const link = element.querySelector(current)?.getBoundingClientRect();
          const cover = element.querySelector('.orbital-cover')?.getBoundingClientRect();
          const caption = element.querySelector('.orbital-caption')?.getBoundingClientRect();
          return { height: element.clientHeight, content: element.scrollHeight,
                   link_below_pane_px: link ? Math.max(0, Math.ceil(link.bottom - pane.bottom)) : null,
                   caption_overlap_px: element.dataset.mode === 'orbit' && cover && caption
                       ? Math.max(0, Math.ceil(Math.min(cover.right - caption.left,cover.bottom - caption.top))) : 0 };
        }""")
        self.result.setdefault("deck_clipping_checks", []).append(sizes)
        require(sizes["content"] <= sizes["height"] + 2, f"Deck content was clipped: {sizes}")
        require(sizes["link_below_pane_px"] is not None and sizes["link_below_pane_px"] <= 2,
                f"Project link lies outside the deck: {sizes}")
        require(sizes["caption_overlap_px"] <= 2, f"Project cover obscures its caption: {sizes}")

    def check_mobile_scroll(self):
        launch = self.page.locator("#openingLaunch")
        sizes = launch.evaluate("""element => ({
          overflow_y: getComputedStyle(element).overflowY, client_height: element.clientHeight, content_height: element.scrollHeight
        })""")
        self.result["mobile_launch_scroll"] = sizes
        require(sizes["overflow_y"] in {"auto", "scroll"} and sizes["content_height"] > sizes["client_height"],
                f"Mobile launch does not scroll to reveal its content: {sizes}")
        launch.evaluate("""element => {
          const target = element.querySelector('[data-feature-id="dafeiyu"]');
          target.scrollIntoView({block:'center',behavior:'instant'});
        }""")
        self.page.wait_for_function("""() => {
          const link = document.querySelector('[data-feature-id="dafeiyu"]').getBoundingClientRect();
          const launch = document.getElementById('openingLaunch');
          return launch.scrollTop > 0 && link.top >= 0 && link.bottom <= innerHeight + 1;
        }""")
        self.result["mobile_project_link_visible_after_scroll"] = True


def screenshot(page: Page, folder: Path | None, name: str) -> str | None:
    if not folder:
        return None
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{name}.png"
    page.screenshot(path=str(path), animations="disabled", timeout=12_000)
    return str(path.resolve())


def entrance(browser, url, args, result, width, reduced, throttle):
    name = "desktop_cold" if width > 500 else f"mobile_{width}"
    with Scenario(browser, url, name, result, width=width, height=900 if width > 500 else 844,
                  touch=width <= 500, reduced=reduced, throttle=throttle) as scenario:
        page = scenario.page
        start_time = time.monotonic()
        scenario.goto_home()
        expect(page.locator("#openingLaunch")).to_be_visible()
        browse = page.locator("#openingLaunch .launch-browse")
        expect(browse).to_be_visible()
        result["browse_visible_ms"] = round_ms(time.monotonic() - start_time)
        expect(page.locator("#startOpening")).to_be_enabled(timeout=25_000)
        result["immersive_button_ready_ms"] = round_ms(time.monotonic() - start_time)
        scenario.check_width()
        # Wait two real paints before reading cold-navigation timing, without delaying every detail.
        page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
        result["cold_navigation"] = page.evaluate(MEASURE)
        result["graphics_before_consent"] = scenario.gpu_requests()
        require(not result["graphics_before_consent"], f"Graphics requested before consent: {result['graphics_before_consent']}")
        result["audio_before_consent"] = scenario.audio_requests()
        if args.expect_silent_standby:
            require(not result["audio_before_consent"], f"Audio requested before consent: {result['audio_before_consent']}")
        deck = page.locator("[data-orbit-deck]")
        if not args.baseline:
            expect(deck).to_be_visible()
            scenario.check_deck_clipping(deck)
            deck.locator('button[data-orbit-mode="orbit"]').click()
            expect(deck.locator('[data-orbit-link]')).to_be_visible()
            project = deck.locator('button[data-orbit-project="anyao"]')
            if width <= 500:
                project.tap()
            else:
                project.press("Enter")
            expect(project).to_have_attribute("aria-pressed", "true")
            selected = deck.locator("[data-orbit-title]").inner_text().strip()
            require(bool(selected), "Project title is empty after selection")
            scenario.check_deck_clipping(deck)
            gallery = deck.locator('button[data-orbit-mode="gallery"]')
            if width <= 500:
                gallery.tap()
            else:
                gallery.press("Enter")
            expect(gallery).to_have_attribute("aria-pressed", "true")
            expect(project).to_have_attribute("aria-pressed", "true")
            expect(deck.locator("[data-orbit-title]")).to_have_text(selected)
            scenario.check_width()
            scenario.check_deck_clipping(deck)
            if width <= 500:
                scenario.check_mobile_scroll()
            if reduced:
                running = deck.evaluate("(element) => element.getAnimations({subtree:true}).filter(ani => ani.playState === 'running').length")
                result["reduced_motion_active_animations"] = running
                require(running == 0, f"{running} animations still running with reduced motion")
            result["stress"] = page.evaluate(STRESS, {"rounds": args.rounds if width > 500 else max(6, args.rounds // 2), "spacing": 55})
            require(not result["stress"]["state_errors"], f"Rapid action state errors: {result['stress']['state_errors'][:3]}")
            scenario.check_width()
            result["graphics_after_deck"] = scenario.gpu_requests()
            require(not result["graphics_after_deck"], f"Deck booted graphics: {result['graphics_after_deck']}")
            result["audio_after_deck"] = scenario.audio_requests()
            if args.expect_silent_standby:
                require(not result["audio_after_deck"], f"Deck downloaded audio assets: {result['audio_after_deck']}")
            deck.locator('button[data-orbit-mode="gallery"]').click()
            result["gallery_screenshot"] = screenshot(page, args.screenshots, f"{name}-gallery")
            if args.screenshots and width <= 500:
                path = args.screenshots / f"{name}-gallery-detail.png"
                deck.screenshot(path=str(path), animations="disabled", timeout=12_000)
                result["gallery_detail_screenshot"] = str(path.resolve())
            deck.locator('button[data-orbit-mode="orbit"]').click()
            result["orbit_screenshot"] = screenshot(page, args.screenshots, f"{name}-orbit")
            if args.screenshots and width <= 500:
                path = args.screenshots / f"{name}-orbit-detail.png"
                deck.screenshot(path=str(path), animations="disabled", timeout=12_000)
                result["orbit_detail_screenshot"] = str(path.resolve())
        elif args.screenshots:
            result["baseline_screenshot"] = screenshot(page, args.screenshots, f"{name}-baseline")
        # All profiles follow the real static archive link; only desktop exercises the full archive.
        archive_url = browse.get_attribute("href")
        require(bool(archive_url), "Direct archive is not a link")
        browse.click()
        # Raw intrinsic IMG dimensions can overflow before blocking CSS and archive
        # initialization settle on a throttled navigation; measure the rendered UI.
        expect(page.locator("body.ribbon-ready")).to_be_visible()
        expect(page.locator("[data-ribbon-view=featured]")).to_be_visible()
        scenario.check_width()
        result["archive_path"] = urlsplit(page.url).path
        if width > 500:
            for target in ("grid","list","ribbon","featured","grid","featured"):
                button = page.locator(f"[data-ribbon-view={target}]")
                button.click()
                expect(button).to_have_attribute("aria-pressed", "true")
                if target == "ribbon" and not args.baseline and args.require_webgl:
                    identity = page.locator("[data-tem-viewer][data-model-url]")
                    expect(identity).to_have_attribute("data-state","ready",timeout=20_000)
                    model = urlsplit(identity.get_attribute("data-model-url")).path
                    require(model.endswith("/tem-orbital-identity.glb"), f"Legacy archive model still in use: {model}")
                    result["live_archive_model"] = model
            result["archive_view_changes"] = 6
            card = page.locator('[data-browse-card][data-project-id="yuanmo"]')
            card.click()
            expect(page.locator("h1").first).to_contain_text("元末逐鹿")
            require("/yuanmo/" in urlsplit(page.url).path, "Selected case URL not reached")
            scenario.check_width()
            result["case_path"] = urlsplit(page.url).path
            media = page.locator("[data-case-media]").first
            if media.count():
                media.click()
                lightbox = page.locator("dialog.case-lightbox")
                expect(lightbox).to_be_visible()
                expect(lightbox).to_have_attribute("data-state","ready")
                page.keyboard.press("Escape")
                expect(lightbox).to_be_hidden()
                expect(media).to_be_focused()
                result["case_lightbox"] = "opened, image loaded, Escape closed, focus returned"
            page.go_back(wait_until="domcontentloaded")
            expect(card).to_be_visible()


def graphics(browser, url, args, result, forced=False, software=False):
    name = "software_renderer_fallback" if software else "forced_graphics_fallback" if forced else "actual_webgl"
    with Scenario(browser, url, name, result, reduced=forced, block_webgl=forced,
                  width=1050, height=810) as scenario:
        page = scenario.page
        scenario.goto_home()
        body = page.locator("body")
        start = page.locator("#startOpening")
        expect(start).to_be_enabled(timeout=25_000)
        require(not scenario.gpu_requests(), "3D imported before entry")
        started = time.monotonic()
        start.click()
        if not forced and not software:
            skip = page.locator("#skipOpening")
            expect(skip).to_be_visible(timeout=8_000)
            skip.click(timeout=8_000)
        expect(body).to_have_attribute("data-opening", "complete", timeout=10_000)
        result["welcome_open_ms"] = round_ms(time.monotonic() - started)
        result["opening_result"] = body.get_attribute("data-opening-result")
        expect(page.locator("#openingLaunch")).to_be_hidden()
        expect(page.locator("#skipOpening")).to_be_hidden()
        page.wait_for_function("['ready','fallback'].includes(document.body.dataset.graphics)", timeout=args.graphics_timeout * 1_000)
        result["graphics_result"] = body.get_attribute("data-graphics")
        result["graphics_settled_ms"] = round_ms(time.monotonic() - started)
        result["graphics_requests"] = scenario.gpu_requests()
        require(any("immersive-engine.js" in path for path in result["graphics_requests"]), "3D entry did not invoke the real engine")
        if software:
            require(result["graphics_result"] == "fallback", "Software renderer did not select the lightweight fallback")
            canvas = page.locator("#space")
            expect(canvas).to_have_attribute("data-fallback-reason", "software-renderer")
            expect(canvas).to_have_attribute("data-startup-phase", "static-software-fallback")
            result["fallback_reason"] = canvas.get_attribute("data-fallback-reason")
            require(not any(path.endswith(".glb") for path in result["graphics_requests"]),
                    "Software renderer should fall back before any GLB download")
        if forced or software:
            require(result["graphics_result"] == "fallback", "Did not recover from blocked WebGL contexts")
            simple_link = page.locator('#expeditionUI a[href*="/work/"]').first
            expect(simple_link).to_be_visible()
            simple_link.click()
            expect(page.locator("[data-ribbon-view=featured]")).to_be_visible()
            result["fallback_archive_path"] = urlsplit(page.url).path
        elif result["graphics_result"] == "ready":
            page.wait_for_function("Number(document.getElementById('space').dataset.frameWindowCount) >= 2", timeout=12_000)
            result["renderer_evidence"] = page.locator("#space").evaluate("""canvas => Object.fromEntries(
                ['graphicsRenderer','graphicsAcceleration','renderFrame','frameRate','frameP95Ms','frameLongCount',
                 'renderGpuMs','gpuTiming','drawCalls','triangles','startupReadyMs','pixelRatio','bloom',
                 'renderStride','renderTargetFps','quality'].map(key => [key, canvas.dataset[key] ?? null]))""")
        elif args.require_webgl:
            raise AssertionError(f"Browser has not rendered the 3D scene: {result['graphics_result']}")
        result["screenshot"] = screenshot(page, args.screenshots, name)


def no_script(browser, url, args, result):
    with Scenario(browser, url, "no_script", result, width=360, height=780, touch=True, js=False) as scenario:
        scenario.goto_home()
        page = scenario.page
        link = page.locator('.no-script a[href*="/work/"]').first
        expect(link).to_be_visible()
        link.tap()
        expect(page.locator('[data-browse-card][data-project-id="yuanmo"]')).to_be_visible()
        result["archive_path"] = urlsplit(page.url).path
        result["screenshot"] = screenshot(page, args.screenshots, "no-script-archive")


def translated(browser, url, args, result):
    with Scenario(browser, url, "english_portfolio", result, width=800, height=850, reduced=True) as scenario:
        scenario.goto_home()
        page = scenario.page
        page.locator(".global-language[data-language-switch]:visible").click()
        expect(page.locator("html")).to_have_attribute("lang","en")
        root = page.locator("[data-orbit-deck]")
        expect(root).to_be_visible()
        root.locator('button[data-orbit-mode="orbit"]').click()
        root.locator('button[data-orbit-project="dafeiyu"]').click()
        title = root.locator("[data-orbit-title]").inner_text().strip()
        require(title.isascii() and bool(title), f"Expected localized project title, got {title!r}")
        root.locator('button[data-orbit-mode="gallery"]').click()
        expect(root.locator("[data-orbit-title]")).to_have_text(title)
        expect(root.locator('button[data-orbit-project="dafeiyu"]')).to_have_attribute("aria-pressed", "true")
        scenario.check_width()
        result["selected_title"] = title
        page.locator(".launch-browse").click()
        expect(page.locator("[data-ribbon-view=featured]")).to_be_visible()
        result["archive_path"] = urlsplit(page.url).path
        require("/en/work/" in result["archive_path"], "English archive link changed language")


def run_set(url, args):
    report = {
        "url": url, "utc": datetime.now(timezone.utc).isoformat(), "baseline": args.baseline,
        "scope": "Sequential browser regression; no endpoint fuzzing, server concurrency, or synthetic network flood.",
        "metrics_note": "Cold timings are one local sample per profile; action-to-rAF is not physical input-to-display latency or GPU time.",
        "scenarios": [],
    }
    with sync_playwright() as playwright:
        def run_test(test):
            result: dict = {}
            report["scenarios"].append(result)
            try:
                test(result)
                result["status"] = "pass"
            except Exception as error:
                result["status"] = "fail"
                result["failure"] = f"{type(error).__name__}: {error}"

        browser = playwright.chromium.launch(
            channel=args.channel or None,
            args=["--disable-background-networking", "--enable-unsafe-swiftshader"]
            if args.swiftshader else ["--disable-background-networking"],
        )
        report["browser_version"] = browser.version
        tests = [
            lambda out: entrance(browser, url, args, out, 1440, False, False),
            lambda out: entrance(browser, url, args, out, 390, False, True),
            lambda out: entrance(browser, url, args, out, 320, True, False),
            lambda out: no_script(browser, url, args, out),
        ]
        if not args.skip_graphics:
            tests += [
                lambda out: graphics(browser, url, args, out, forced=True),
                lambda out: graphics(browser, url, args, out),
            ]
        if not args.baseline:
            tests.append(lambda out: translated(browser, url, args, out))
        for test in tests:
            run_test(test)
        browser.close()
        if args.software_fallback:
            software_browser = playwright.chromium.launch(channel=args.channel or None, args=[
                "--disable-background-networking", "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader", "--disable-gpu-sandbox",
            ])
            try:
                run_test(lambda out: graphics(software_browser, url, args, out, software=True))
            finally:
                software_browser.close()
    report["passed"] = len([item for item in report["scenarios"] if item["status"] == "pass"])
    report["failed"] = len(report["scenarios"]) - report["passed"]
    return report


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", help="Use a deployed/preview URL, instead of starting the local Node static server.")
    parser.add_argument("--report", type=Path, help="Write a complete JSON report.")
    parser.add_argument("--screenshots", type=Path, help="Capture viewport PNGs in the given directory.")
    parser.add_argument("--baseline", action="store_true", help="Run without expecting the new orbital deck.")
    parser.add_argument("--rounds", type=int, default=24, choices=range(6, 61), metavar="6..60")
    parser.add_argument("--channel", default="chrome", help="Playwright browser channel; pass an empty string for bundled Chromium.")
    parser.add_argument("--skip-graphics", action="store_true", help="Run the HTML and archive checks only.")
    parser.add_argument("--swiftshader", action="store_true", help="Allow Chromium software WebGL when a GPU is unavailable.")
    parser.add_argument("--require-webgl", action="store_true", help="Fail if the real scene falls back on this browser.")
    parser.add_argument("--expect-silent-standby", action="store_true", help="Require no audio downloads from homepage/deck activity before immersive opt-in.")
    parser.add_argument("--software-fallback", action="store_true", help="Also verify explicit software rendering falls back without downloading models.")
    parser.add_argument("--graphics-timeout", type=int, default=30, choices=range(10, 61), metavar="10..60")
    args = parser.parse_args()
    if args.url:
        url = urlsplit(args.url)
        if url.scheme not in {"http", "https"} or not url.hostname or url.username or url.password or url.query or url.fragment:
            parser.error("--url must be a normal HTTP(S) entry URL, without credentials, a query, or a fragment")
        report = run_set(args.url, args)
    else:
        with local_site() as url:
            report = run_set(url, args)
    output = json.dumps(report, ensure_ascii=False, indent=2)
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(output + "\n", encoding="utf-8")
    print(output)
    return 1 if report["failed"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
