import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";

const ORIGIN = "http://127.0.0.1:4321";
const EMAIL = "rahimshah.mandozay@gmail.com";
const HERO_TITLE = "I’m Rahim Shah, I think before design.";
const TITLE_CARD_1 =
  "Agrimate AI - AI-powered mobile app to manage crops easier and specific.";
const TITLE_CARD_2 =
  "PJ Distributer - Website redesign for higher conversion to make more sales.";
const CALENDLY_URL = "https://calendly.com/rahimshah-mandozay/15-minute-call";
const DRIVE_URL =
  "https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing";
const LINKEDIN_URL = "https://www.linkedin.com/in/rahimshahmandozay";
const X_URL = "https://x.com/rsmandozay";
const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
  { label: "About", href: "#about" },
];

interface ViewportSpec {
  name: string;
  width: number;
  height: number;
  screenshot: string;
}

const VIEWPORTS: ViewportSpec[] = [
  { name: "desktop", width: 1440, height: 900, screenshot: "desktop-1440.png" },
  { name: "laptop", width: 1280, height: 800, screenshot: "laptop-1280.png" },
  { name: "tablet", width: 1024, height: 768, screenshot: "tablet-1024.png" },
  { name: "mobile", width: 390, height: 844, screenshot: "mobile-390.png" },
];

function trackPageIssues(page: Page) {
  const issues: string[] = [];
  const assetResponses: { type: string; url: string }[] = [];
  const requests: string[] = [];

  page.on("request", (request) => requests.push(request.url()));
  page.on("console", (message) => {
    if (message.type() === "error") issues.push(`console error: ${message.text()}`);
  });
  page.on("pageerror", (error) => issues.push(`page error: ${error.message}`));
  page.on("response", (response) => {
    const url = response.url();
    if (response.status() >= 400) issues.push(`HTTP ${response.status()}: ${url}`);
    const type = response.request().resourceType();
    if (type === "font" || type === "image") assetResponses.push({ type, url });
  });
  page.on("requestfailed", (request) => {
    issues.push(`request failed: ${request.url()} (${request.failure()?.errorText ?? "unknown"})`);
  });

  return { issues, assetResponses, requests };
}

async function disableSmoothScroll(page: Page) {
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
}

async function loadLazyAssets(page: Page) {
  await page.evaluate(async () => {
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    const step = Math.max(window.innerHeight * 0.8, 1);
    for (let y = 0; y <= root.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolveStep) => setTimeout(resolveStep, 40));
    }
    window.scrollTo(0, root.scrollHeight);
    await new Promise((resolveStep) => setTimeout(resolveStep, 100));
    window.scrollTo(0, 0);
    await new Promise((resolveStep) => setTimeout(resolveStep, 100));
    root.style.scrollBehavior = previousBehavior;
    await document.fonts.ready;
  });
  await page.waitForFunction(() =>
    Array.from(document.images).every((image) => image.complete),
  );
}

async function expectNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
}

async function scrollSectionIntoView(page: Page, id: string) {
  await disableSmoothScroll(page);
  await page.evaluate((sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ block: "start", behavior: "instant" });
  }, id);
}

async function expectSectionVisible(page: Page, section: Locator) {
  await expect
    .poll(
      async () => {
        const box = await section.boundingBox();
        if (!box) return false;
        const viewportHeight = page.viewportSize()?.height ?? 0;
        const visibleTop = Math.max(box.y, 0);
        const visibleBottom = Math.min(box.y + box.height, viewportHeight);
        const visibleHeight = visibleBottom - visibleTop;
        const expectedVisible = Math.min(box.height, viewportHeight) * 0.5;
        return visibleHeight >= expectedVisible;
      },
      { timeout: 5_000 },
    )
    .toBe(true);
}

async function expectRunningAnimation(locator: Locator) {
  await expect
    .poll(async () =>
      locator.evaluate((element) => {
        const style = getComputedStyle(element);
        const running = element
          .getAnimations()
          .some((animation) => animation.playState === "running");
        return style.animationName !== "none" && style.animationPlayState === "running" && running;
      }),
    )
    .toBe(true);
}

async function expectLinkHealth(link: Locator, href: string) {
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute("href", href);
  await expect(link).toHaveAttribute("target", "_blank");
  const rel = (await link.getAttribute("rel")) ?? "";
  expect(rel.split(/\s+/)).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
}

async function expectProjectLabelIsPlainText(link: Locator) {
  await expect(link).toHaveCount(1);
  const info = await link.evaluate((element) => ({
    tagName: element.tagName,
    hasHref: element.hasAttribute("href"),
  }));
  expect(info.tagName).not.toBe("A");
  expect(info.hasHref).toBe(false);
}

function screenshotPath(testInfo: TestInfo, name: string) {
  const configFile = testInfo.config.configFile ?? "";
  const projectRoot = configFile.replace(/[\\/][^\\/]*$/, "");
  const base = projectRoot || testInfo.config.rootDir;
  return `${base}/test-results/screenshots/${name}`;
}

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.name} ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("shared checks and screenshot", async ({ page }, testInfo) => {
      const { issues, assetResponses, requests } = trackPageIssues(page);
      await page.goto("/", { waitUntil: "load" });
      await loadLazyAssets(page);
      await disableSmoothScroll(page);

      const headings = page.locator("h1");
      await expect(headings).toHaveCount(1);
      const heroHeading = page.locator(".hero h1");
      await expect(heroHeading).toBeVisible();
      await expect(heroHeading).toHaveText(HERO_TITLE);

      for (const { href } of NAV_LINKS) {
        await expect(page.locator(href)).toHaveCount(1);
      }

      const projectCards = page.locator("[data-project-card]");
      await expect(projectCards).toHaveCount(2);
      await expect(page.locator("[data-testimonial]")).toHaveCount(3);

      const card1 = projectCards.nth(0);
      const card2 = projectCards.nth(1);
      await expect(card1.locator(".project-card__title")).toHaveText(TITLE_CARD_1);
      await expect(card2.locator(".project-card__title")).toHaveText(TITLE_CARD_2);
      await expect(card1.locator("img")).toHaveAttribute("src", "/images/work-agrimate-ai.svg");
      await expect(card2.locator("img")).toHaveAttribute("src", "/images/work-pj-distributer.svg");
      for (const card of [card1, card2]) {
        const image = await card.locator("img").evaluate((element) => {
          const img = element as HTMLImageElement;
          return { complete: img.complete, naturalWidth: img.naturalWidth };
        });
        expect(image.complete).toBe(true);
        expect(image.naturalWidth).toBeGreaterThan(0);
      }

      await expect(page.getByText("Coming soon", { exact: true })).toHaveCount(1);
      await expect(card2.getByText("Coming soon", { exact: true })).toHaveCount(1);
      await expect(card1.getByText("Coming soon", { exact: true })).toHaveCount(0);
      await expectProjectLabelIsPlainText(card1.getByText("See live", { exact: true }));
      await expectProjectLabelIsPlainText(card2.getByText("See live", { exact: true }));
      await expectProjectLabelIsPlainText(card1.getByText("Read case study →", { exact: true }));
      await expect(page.locator("#work a")).toHaveCount(0);

      await expectLinkHealth(page.getByRole("link", { name: "View resume", exact: true }), DRIVE_URL);
      const primaryCtas = page.getByRole("link", {
        name: "Let’s talk on your project",
        exact: true,
      });
      await expect(primaryCtas).toHaveCount(2);
      for (let index = 0; index < 2; index += 1) {
        await expectLinkHealth(primaryCtas.nth(index), CALENDLY_URL);
      }
      const emailLink = page.getByRole("link", { name: EMAIL, exact: true });
      await expect(emailLink).toHaveCount(1);
      await expect(emailLink).toHaveAttribute("href", `mailto:${EMAIL}`);
      await expectLinkHealth(page.getByRole("link", { name: "LinkedIn", exact: true }), LINKEDIN_URL);
      await expectLinkHealth(page.getByRole("link", { name: "X(Twitter)", exact: true }), X_URL);
      await expect(page.locator('a[href="#"]')).toHaveCount(0);
      await expect(page.locator("form")).toHaveCount(0);

      const testimonialCards = page.locator("[data-testimonial]");
      const shekiba = testimonialCards.filter({ hasText: "Shekiba Naseri" });
      await expect(shekiba).toHaveCount(1);
      const placeholder = shekiba.locator("[data-avatar-placeholder]");
      await expect(placeholder).toHaveCount(1);
      await expect(placeholder).toBeVisible();
      const placeholderInfo = await placeholder.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return {
          width: rect.width,
          height: rect.height,
          backgroundColor: getComputedStyle(element).backgroundColor,
          text: (element.textContent ?? "").trim(),
          images: element.querySelectorAll("img").length,
        };
      });
      expect(placeholderInfo.width).toBeCloseTo(56, 1);
      expect(placeholderInfo.height).toBeCloseTo(56, 1);
      expect(placeholderInfo.backgroundColor).toBe("rgb(244, 247, 242)");
      expect(placeholderInfo.text).toBe("");
      expect(placeholderInfo.images).toBe(0);
      await expect(shekiba.locator("img")).toHaveCount(0);

      for (const name of ["Muhammad Nabi", "Rahim Dad Azimi"]) {
        const card = testimonialCards.filter({ hasText: name });
        await expect(card).toHaveCount(1);
        const avatar = card.locator("img");
        await expect(avatar).toHaveCount(1);
        await expect(avatar).toBeVisible();
        expect(((await avatar.getAttribute("alt")) ?? "").trim().length).toBeGreaterThan(0);
      }

      await expect(page.locator(".about__experience")).toHaveText(
        "2+ years of experience in the industry",
      );
      const bio = ((await page.locator(".about__bio").textContent()) ?? "").trim();
      expect(bio.endsWith("it..")).toBe(true);

      for (const asset of assetResponses) {
        expect(new URL(asset.url).origin).toBe(ORIGIN);
      }
      expect(assetResponses.some((asset) => asset.type === "font")).toBe(true);
      expect(assetResponses.some((asset) => asset.type === "image")).toBe(true);
      for (const request of requests) {
        const url = new URL(request);
        if (url.protocol === "http:" || url.protocol === "https:") {
          expect(url.origin).toBe(ORIGIN);
        }
      }
      const imageSources = await page
        .locator("img")
        .evaluateAll((images) => images.map((image) => (image as HTMLImageElement).src));
      for (const source of imageSources) {
        expect(new URL(source).origin).toBe(ORIGIN);
      }

      await expectNoHorizontalOverflow(page);
      for (const { href } of NAV_LINKS) {
        const id = href.slice(1);
        await scrollSectionIntoView(page, id);
        await expectSectionVisible(page, page.locator(href));
        await expectNoHorizontalOverflow(page);
      }

      await page.evaluate(() => window.scrollTo(0, 0));
      expect(issues).toEqual([]);

      const filePath = screenshotPath(testInfo, viewport.screenshot);
      await page.screenshot({ path: filePath, fullPage: true });
    });

    test("header pin/unpin", async ({ page }) => {
      await page.goto("/", { waitUntil: "load" });
      await disableSmoothScroll(page);
      const header = page.locator(".header");

      const initial = await page.evaluate(() => {
        const headerElement = document.querySelector(".header") as HTMLElement;
        const work = document.getElementById("work") as HTMLElement;
        const style = getComputedStyle(headerElement);
        return {
          position: style.position,
          backgroundColor: style.backgroundColor,
          color: style.color,
          headerHeight: headerElement.getBoundingClientRect().height,
          workTop: work.getBoundingClientRect().top + window.scrollY,
          documentHeight: document.documentElement.scrollHeight,
        };
      });
      expect(initial.position).not.toBe("fixed");
      expect(initial.backgroundColor).toBe("rgb(20, 20, 20)");
      expect(initial.color).toBe("rgb(255, 255, 255)");

      await page.evaluate(
        ({ workTop, headerHeight }) => window.scrollTo(0, workTop - headerHeight + 2),
        initial,
      );
      await expect.poll(async () => header.getAttribute("data-pinned")).toBe("true");
      const pinned = await page.evaluate(() => {
        const headerElement = document.querySelector(".header") as HTMLElement;
        const style = getComputedStyle(headerElement);
        const rect = headerElement.getBoundingClientRect();
        return {
          position: style.position,
          top: rect.top,
          left: rect.left,
          width: rect.width,
          backgroundColor: style.backgroundColor,
          color: style.color,
          statusColor: getComputedStyle(
            document.querySelector(".nav__status") as HTMLElement,
          ).color,
          documentHeight: document.documentElement.scrollHeight,
          viewportWidth: window.innerWidth,
        };
      });
      expect(pinned.position).toBe("fixed");
      expect(pinned.top).toBeCloseTo(0, 1);
      expect(pinned.left).toBeCloseTo(0, 1);
      expect(pinned.width).toBeCloseTo(pinned.viewportWidth, 1);
      expect(pinned.backgroundColor).toBe("rgb(255, 255, 255)");
      expect(pinned.color).toBe("rgb(20, 20, 20)");
      expect(pinned.statusColor).toBe("rgb(20, 20, 20)");
      expect(pinned.documentHeight).toBe(initial.documentHeight);

      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(async () => header.getAttribute("data-pinned")).toBeNull();
      const unpinned = await page.evaluate(() => {
        const headerElement = document.querySelector(".header") as HTMLElement;
        const style = getComputedStyle(headerElement);
        return {
          position: style.position,
          backgroundColor: style.backgroundColor,
          documentHeight: document.documentElement.scrollHeight,
        };
      });
      expect(unpinned.position).not.toBe("fixed");
      expect(unpinned.backgroundColor).toBe("rgb(20, 20, 20)");
      expect(unpinned.documentHeight).toBe(initial.documentHeight);
    });

    test(`reduced motion ${viewport.name}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/", { waitUntil: "load" });
      const info = await page.evaluate(() => {
        const tracks = [".hero__tags-track", ".logos__track"].map((selector) => {
          const element = document.querySelector(selector) as HTMLElement;
          const style = getComputedStyle(element);
          return {
            animationName: style.animationName,
            running: element
              .getAnimations()
              .filter((animation) => animation.playState === "running").length,
          };
        });
        const button = document.querySelector(".hero__actions .button") as HTMLElement;
        const image = document.querySelector(".project-card__image") as HTMLElement;
        const durations = (element: HTMLElement) =>
          getComputedStyle(element)
            .transitionDuration.split(",")
            .map((value) => value.trim());
        return {
          tracks,
          buttonDurations: durations(button),
          imageDurations: durations(image),
          buttonTransitionProperty: getComputedStyle(button).transitionProperty,
          scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
        };
      });
      for (const track of info.tracks) {
        expect(track.animationName).toBe("none");
        expect(track.running).toBe(0);
      }
      for (const duration of [...info.buttonDurations, ...info.imageDurations]) {
        expect(duration).toBe("0s");
      }
      expect(info.buttonTransitionProperty).toBe("none");
      expect(info.scrollBehavior).toBe("auto");
    });

    if (viewport.width === 1440) {
      test("desktop layout and navigation", async ({ page }) => {
        await page.goto("/", { waitUntil: "load" });
        await disableSmoothScroll(page);

        const navLinks = page.locator(".nav__list a");
        await expect(navLinks).toHaveCount(NAV_LINKS.length);
        for (let index = 0; index < NAV_LINKS.length; index += 1) {
          const { label, href } = NAV_LINKS[index];
          const link = navLinks.nth(index);
          await expect(link).toBeVisible();
          await expect(link).toHaveText(label);
          await expect(link).toHaveAttribute("href", href);
        }
        await expect(page.locator(".nav__toggle")).toHaveCount(0);
        await expect(page.locator(".header button")).toHaveCount(0);

        await expect(page.locator(".hero__photo--desktop")).toBeVisible();
        await expect(page.locator(".hero__photo--mobile")).toBeHidden();
        await expect(page.locator(".hero__tags")).toBeVisible();
        await expectRunningAnimation(page.locator(".hero__tags-track"));
        await expect(page.locator(".hero__tags .tags").first().locator(".tags__item")).toHaveCount(4);
        await expect(page.locator(".hero__tags .tags").first().locator(".tags__item")).toHaveText([
          "UI UX design",
          "Product design",
          "Design system",
          "UX research",
        ]);

        const logoLabel = page.locator(".logos__label");
        await expect(logoLabel).toBeVisible();
        await expect(logoLabel).toHaveText("Worked with →");
        expect(
          await logoLabel.evaluate((element) => getComputedStyle(element).animationName),
        ).toBe("none");
        await expectRunningAnimation(page.locator(".logos__track"));

        const projectBoxes = await page.locator("[data-project-card]").evaluateAll((elements) =>
          elements.map((element) => {
            const rect = element.getBoundingClientRect();
            return { left: rect.left, right: rect.right, top: rect.top };
          }),
        );
        expect(projectBoxes).toHaveLength(2);
        expect(Math.abs(projectBoxes[0].top - projectBoxes[1].top)).toBeLessThan(2);
        expect(projectBoxes[1].left).toBeGreaterThan(projectBoxes[0].left);

        const testimonialBoxes = await page.locator("[data-testimonial]").evaluateAll((elements) =>
          elements.map((element) => {
            const rect = element.getBoundingClientRect();
            return { left: rect.left, top: rect.top };
          }),
        );
        expect(testimonialBoxes).toHaveLength(3);
        for (let index = 1; index < testimonialBoxes.length; index += 1) {
          expect(Math.abs(testimonialBoxes[index].top - testimonialBoxes[0].top)).toBeLessThan(2);
          expect(testimonialBoxes[index].left).toBeGreaterThan(testimonialBoxes[index - 1].left);
        }

        const contactInfo = await page.locator("#contact .contact").evaluate((element) => {
          const rect = element.getBoundingClientRect();
          return {
            left: rect.left,
            right: rect.right,
            borderRadius: getComputedStyle(element).borderRadius,
            viewportWidth: window.innerWidth,
          };
        });
        expect(contactInfo.left).toBeGreaterThan(0);
        expect(contactInfo.right).toBeLessThan(contactInfo.viewportWidth);
        expect(contactInfo.borderRadius).toBe("32px");

        const aboutBox = await page.locator(".about__media").boundingBox();
        expect(aboutBox).not.toBeNull();
        expect(aboutBox!.width).toBeCloseTo(148, 0);
        expect(aboutBox!.height).toBeCloseTo(148, 0);

        await page.locator('.nav__list a[href="#work"]').click();
        await expect.poll(async () => page.locator(".header").getAttribute("data-pinned")).toBe("true");
        await expect
          .poll(
            async () => {
              const positions = await page.evaluate(() => {
                const headerRect = document.querySelector(".header")!.getBoundingClientRect();
                const workRect = document.getElementById("work")!.getBoundingClientRect();
                return { headerBottom: headerRect.bottom, workTop: workRect.top };
              });
              return (
                positions.workTop >= positions.headerBottom - 1 &&
                positions.workTop <= positions.headerBottom + 40
              );
            },
            { timeout: 5_000 },
          )
          .toBe(true);
      });

      test("desktop hover states", async ({ page }) => {
        await page.goto("/", { waitUntil: "load" });
        await disableSmoothScroll(page);

        const cardImage = page.locator("[data-project-card]").first().locator(".project-card__image");
        await cardImage.scrollIntoViewIfNeeded();
        await cardImage.hover();
        await expect
          .poll(async () =>
            cardImage.evaluate((element) => {
              const transform = getComputedStyle(element).transform;
              const match = transform.match(/matrix\(([^)]+)\)/);
              return match ? Number(match[1].split(",")[0]) : 1;
            }),
          )
          .toBeGreaterThan(1.01);

        const aboutPhoto = page.locator(".about__photo");
        await aboutPhoto.scrollIntoViewIfNeeded();
        await aboutPhoto.hover();
        await expect
          .poll(async () =>
            aboutPhoto.evaluate((element) => {
              const transform = getComputedStyle(element).transform;
              const match = transform.match(/matrix\(([^)]+)\)/);
              return match ? Number(match[1].split(",")[0]) : 1;
            }),
          )
          .toBeGreaterThan(1.01);

        await page.evaluate(() => window.scrollTo(0, 0));
        const primary = page.locator(".hero__actions .button--primary");
        const secondary = page.locator(".hero__actions .button--secondary");

        const checkHover = async (
          button: Locator,
          expectedBorder: string,
          expectedLabel: string,
        ) => {
          const before = await button.boundingBox();
          expect(before).not.toBeNull();
          await button.hover();
          await expect
            .poll(async () =>
              button.evaluate(
                (element, expected) => {
                  const style = getComputedStyle(element);
                  return (
                    style.backgroundColor === "rgba(0, 0, 0, 0)" &&
                    style.borderTopWidth === "2px" &&
                    style.borderRightWidth === "2px" &&
                    style.borderBottomWidth === "2px" &&
                    style.borderLeftWidth === "2px" &&
                    style.borderTopStyle === "solid" &&
                    style.borderBottomStyle === "solid" &&
                    style.borderTopColor === expected.border &&
                    style.borderRightColor === expected.border &&
                    style.borderBottomColor === expected.border &&
                    style.borderLeftColor === expected.border &&
                    style.color === expected.label
                  );
                },
                { border: expectedBorder, label: expectedLabel },
              ),
            )
            .toBe(true);
          const after = await button.boundingBox();
          expect(after).not.toBeNull();
          expect(Math.abs(after!.x - before!.x)).toBeLessThan(0.5);
          expect(Math.abs(after!.y - before!.y)).toBeLessThan(0.5);
          expect(Math.abs(after!.width - before!.width)).toBeLessThan(0.5);
          expect(Math.abs(after!.height - before!.height)).toBeLessThan(0.5);
          await page.mouse.move(0, 0);
        };

        await checkHover(primary, "rgb(211, 255, 0)", "rgb(211, 255, 0)");
        await checkHover(secondary, "rgb(31, 31, 31)", "rgb(255, 255, 255)");
      });
    }

    if (viewport.width === 1280 || viewport.width === 1024) {
      test("desktop layout retained and scaled", async ({ page }) => {
        await page.goto("/", { waitUntil: "load" });
        await disableSmoothScroll(page);

        const navLinks = page.locator(".nav__list a");
        await expect(navLinks).toHaveCount(NAV_LINKS.length);
        for (let index = 0; index < NAV_LINKS.length; index += 1) {
          await expect(navLinks.nth(index)).toBeVisible();
        }
        await expect(page.locator(".nav__toggle")).toHaveCount(0);
        await expect(page.locator(".header button")).toHaveCount(0);

        const projectBoxes = await page.locator("[data-project-card]").evaluateAll((elements) =>
          elements.map((element) => ({
            top: element.getBoundingClientRect().top,
            left: element.getBoundingClientRect().left,
          })),
        );
        expect(projectBoxes).toHaveLength(2);
        expect(Math.abs(projectBoxes[0].top - projectBoxes[1].top)).toBeLessThan(2);
        expect(projectBoxes[1].left).toBeGreaterThan(projectBoxes[0].left);

        const testimonialBoxes = await page.locator("[data-testimonial]").evaluateAll((elements) =>
          elements.map((element) => ({
            top: element.getBoundingClientRect().top,
            left: element.getBoundingClientRect().left,
          })),
        );
        expect(testimonialBoxes).toHaveLength(3);
        for (let index = 1; index < testimonialBoxes.length; index += 1) {
          expect(Math.abs(testimonialBoxes[index].top - testimonialBoxes[0].top)).toBeLessThan(2);
          expect(testimonialBoxes[index].left).toBeGreaterThan(testimonialBoxes[index - 1].left);
        }

        const metrics = await page.evaluate(() => {
          const heroTitle = document.querySelector(".hero__title") as HTMLElement;
          const container = document.querySelector("#work.container") as HTMLElement;
          return {
            heroFontSize: parseFloat(getComputedStyle(heroTitle).fontSize),
            containerPadding: parseFloat(getComputedStyle(container).paddingLeft),
          };
        });

        if (viewport.width === 1280) {
          expect(metrics.heroFontSize).toBeLessThan(72);
          expect(metrics.heroFontSize).toBeGreaterThan(56);
          expect(metrics.containerPadding).toBeLessThan(64);
          expect(metrics.containerPadding).toBeGreaterThan(32);
        } else {
          expect(metrics.heroFontSize).toBeCloseTo(56, 1);
          expect(metrics.containerPadding).toBeCloseTo(32, 1);
        }

        await expectNoHorizontalOverflow(page);
      });
    }

    if (viewport.width === 390) {
      test("mobile layout", async ({ page }) => {
        await page.goto("/", { waitUntil: "load" });
        await disableSmoothScroll(page);

        const header = page.locator(".header");
        await expect(header.locator(".nav__status")).toBeVisible();
        await expect(header.locator(".nav__status")).toHaveText("Available");
        await expect(header.locator(".nav__dot")).toBeVisible();
        await expect(header.locator(".nav__dot")).toHaveAttribute("src", "/images/green-dot.svg");
        const headerCta = header.locator(".nav__cta");
        await expect(headerCta).toBeVisible();
        await expect(headerCta).toHaveText("Let’s talk →");
        await expect(headerCta).toHaveAttribute("href", "#contact");
        await expect(header.locator(".nav__list")).toBeHidden();
        await expect(header.locator(".nav__list a:visible")).toHaveCount(0);
        await expect(header.locator(".nav__toggle")).toHaveCount(0);
        await expect(header.locator("button")).toHaveCount(0);

        const mobilePhoto = page.locator(".hero__photo--mobile");
        await expect(mobilePhoto).toBeVisible();
        await expect(page.locator(".hero__photo--desktop")).toBeHidden();
        const primary = page.locator(".hero__actions .button--primary");
        const secondary = page.locator(".hero__actions .button--secondary");
        await expect(primary).toBeVisible();
        await expect(secondary).toBeVisible();
        const heroBoxes = await page.evaluate(() => {
          const selectors = [
            ".hero__photo--mobile",
            ".hero__title",
            ".hero__text",
            ".hero__actions .button--primary",
            ".hero__actions .button--secondary",
          ];
          return selectors.map((selector) => {
            const element = document.querySelector(selector) as HTMLElement;
            const rect = element.getBoundingClientRect();
            return { top: rect.top + window.scrollY, width: rect.width, height: rect.height };
          });
        });
        for (let index = 1; index < heroBoxes.length; index += 1) {
          expect(heroBoxes[index].top).toBeGreaterThan(heroBoxes[index - 1].top);
        }
        const actionsWidth = await page
          .locator(".hero__actions")
          .evaluate((element) => element.getBoundingClientRect().width);
        expect(heroBoxes[3].width).toBeCloseTo(actionsWidth, 0);
        expect(heroBoxes[4].width).toBeCloseTo(actionsWidth, 0);
        expect(heroBoxes[3].height).toBeCloseTo(57, 0);
        expect(heroBoxes[4].height).toBeCloseTo(57, 0);

        await expect(page.locator(".hero__tags")).toBeHidden();
        await expect(page.locator(".logos__label")).toBeHidden();
        await expectRunningAnimation(page.locator(".logos__track"));
        const logoClip = await page.evaluate(() => {
          const viewportElement = document.querySelector(".logos__viewport") as HTMLElement;
          const track = document.querySelector(".logos__track") as HTMLElement;
          return {
            overflowX: getComputedStyle(viewportElement).overflowX,
            trackWidth: track.getBoundingClientRect().width,
            viewportWidth: viewportElement.clientWidth,
          };
        });
        expect(logoClip.overflowX).toBe("hidden");
        expect(logoClip.trackWidth).toBeGreaterThan(logoClip.viewportWidth);

        const cardBoxes = await page.locator("[data-project-card]").evaluateAll((elements) =>
          elements.map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              left: rect.left,
              top: rect.top + window.scrollY,
              width: rect.width,
              height: rect.height,
            };
          }),
        );
        expect(cardBoxes).toHaveLength(2);
        expect(Math.abs(cardBoxes[0].left - cardBoxes[1].left)).toBeLessThan(1);
        expect(Math.abs(cardBoxes[0].width - cardBoxes[1].width)).toBeLessThan(1);
        expect(cardBoxes[1].top).toBeGreaterThanOrEqual(
          cardBoxes[0].top + cardBoxes[0].height - 1,
        );

        const strip = page.locator("#testimonials .quotes");
        const stripMetrics = await strip.evaluate((element) => {
          const style = getComputedStyle(element);
          return {
            overflowX: style.overflowX,
            scrollSnapType: style.scrollSnapType,
            scrollbarWidth: style.scrollbarWidth,
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
          };
        });
        expect(["auto", "scroll"]).toContain(stripMetrics.overflowX);
        expect(stripMetrics.scrollSnapType).toContain("x");
        expect(stripMetrics.scrollSnapType).toContain("mandatory");
        expect(stripMetrics.scrollbarWidth).toBe("none");
        expect(stripMetrics.scrollWidth).toBeGreaterThan(stripMetrics.clientWidth);

        const cardMetrics = await page.locator("[data-testimonial]").evaluateAll((elements) =>
          elements.map((element) => ({
            width: element.getBoundingClientRect().width,
            scrollSnapAlign: getComputedStyle(element).scrollSnapAlign,
          })),
        );
        for (const metric of cardMetrics) {
          expect(metric.scrollSnapAlign).toBe("start");
          expect(metric.width).toBeCloseTo(342, 0);
        }
        const scrollDelta = await strip.evaluate((element) => {
          const cards = Array.from(
            element.querySelectorAll("[data-testimonial]"),
          ) as HTMLElement[];
          const delta = cards[1].offsetLeft - cards[0].offsetLeft;
          element.scrollTo({ left: delta, behavior: "instant" });
          return delta;
        });
        await expect
          .poll(async () =>
            strip.evaluate(
              (element, delta) => Math.abs(element.scrollLeft - delta) <= 2,
              scrollDelta,
            ),
          )
          .toBe(true);
        const pageScroll = await page.evaluate(() => ({
          windowX: window.scrollX,
          documentLeft: document.documentElement.scrollLeft,
        }));
        expect(pageScroll.windowX).toBe(0);
        expect(pageScroll.documentLeft).toBe(0);
        await expectNoHorizontalOverflow(page);

        const contactInfo = await page.locator("#contact .contact").evaluate((element) => {
          const rect = element.getBoundingClientRect();
          const cta = element.querySelector(".contact__cta") as HTMLElement;
          const ctaRect = cta.getBoundingClientRect();
          return {
            left: rect.left,
            right: rect.right,
            width: rect.width,
            borderRadius: getComputedStyle(element).borderRadius,
            viewportWidth: window.innerWidth,
            ctaWidth: ctaRect.width,
            ctaHeight: ctaRect.height,
          };
        });
        expect(contactInfo.left).toBeCloseTo(0, 1);
        expect(contactInfo.right).toBeCloseTo(contactInfo.viewportWidth, 1);
        expect(contactInfo.width).toBeCloseTo(contactInfo.viewportWidth, 1);
        expect(contactInfo.borderRadius).toBe("0px");
        expect(contactInfo.ctaWidth).toBeCloseTo(contactInfo.viewportWidth - 48, 0);
        expect(contactInfo.ctaHeight).toBeCloseTo(57, 0);
        await expect(page.locator("#contact .contact__text")).toBeHidden();

        const aboutBox = await page.locator(".about__media").boundingBox();
        expect(aboutBox).not.toBeNull();
        expect(aboutBox!.width).toBeCloseTo(74, 0);
        expect(aboutBox!.height).toBeCloseTo(74, 0);

        const backToTop = await page.locator(".footer__top").boundingBox();
        expect(backToTop).not.toBeNull();
        expect(backToTop!.width).toBeCloseTo(48, 0);
        expect(backToTop!.height).toBeCloseTo(48, 0);

        const placeholder = page.locator("[data-avatar-placeholder]");
        const placeholderBox = await placeholder.boundingBox();
        expect(placeholderBox).not.toBeNull();
        expect(placeholderBox!.width).toBeCloseTo(56, 0);
        expect(placeholderBox!.height).toBeCloseTo(56, 0);
      });
    }
  });
}
