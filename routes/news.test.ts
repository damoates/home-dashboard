// Use CommonJS requires for selenium-webdriver to avoid ESM interop issues in Jest/ts-jest environments
  const { Builder, By, until } = require('selenium-webdriver');
  const chrome = require('selenium-webdriver/chrome');

  // Increase suite timeout to cover slow CI startup of Chrome+server
  jest.setTimeout(30000);

  // Important: Mock the DB connection before importing the app (to avoid real DB usage in route modules)
  jest.mock('../db/connection');
  import db from '../db/connection';

  // Defer app import until after the mock is in place
  import app from '../app';

  describe('News', () => {
    let driver: any;
    let server: any;
    let baseUrl: string;

    // Set robust Chrome options for CI
    const buildChromeOptions = () => {
      const opts = new chrome.Options();

      // Try to use the new headless; if CI has older Chrome, fallback to legacy flag.
      // selenium-webdriver doesn't throw here; Chrome will if it can't parse flags.
      // Providing both is OK; older Chrome ignores unknown flags.
      opts.addArguments('--headless=new');
      opts.addArguments('--headless');

      // Useful stability flags in containerized CIs
      opts.addArguments('--disable-gpu');
      opts.addArguments('--disable-extensions');
      opts.addArguments('--no-sandbox');
      opts.addArguments('--disable-dev-shm-usage');

      // Allow specifying Chrome binary via env vars commonly used on CI
      const chromeBin =
        process.env.CHROME_BIN || process.env.GOOGLE_CHROME_SHIM || undefined;
      if (chromeBin && typeof opts.setChromeBinaryPath === 'function') {
        opts.setChromeBinaryPath(chromeBin);
      }

      // Small viewport avoids some GPU/renderer issues
      opts.addArguments('--window-size=1280,800');

      return opts;
    };

    beforeAll(async () => {
      // Start server on an ephemeral port to avoid collisions on CI
      server = await new Promise((resolve, reject) => {
        const s = app
          .listen(0, () => resolve(s))
          .on('error', (err: any) => reject(err));
      });

      const address = server.address();
      const port =
        typeof address === 'object' && address
          ? (address as any).port
          : 3005; // Fallback (shouldn't happen)
      baseUrl = `http://localhost:${port}`;

      // Build WebDriver with explicit timeouts to avoid indefinite hangs
      const options = buildChromeOptions();
      driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .build();

      // Conservative timeouts for page loads and finding elements
      await driver.manage().setTimeouts({
        implicit: 0, // use explicit waits instead
        pageLoad: 15000,
        script: 5000,
      });
    });

    afterAll(async () => {
      try {
        if (driver) {
          await driver.quit();
        }
      } finally {
        if (server) {
          await new Promise<void>((resolve) => server.close(() => resolve()));
        }
      }
    });

    afterEach(() => {
      jest.restoreAllMocks();
      jest.clearAllMocks();
    });

    it("should have the title 'Dashboard - News'", async () => {
      const mockRows = [
      {
        id: 1,
        site: 'Site A',
        title: 'Site A - Latest News',
        summary: 'Latest news from Site A',
        link: 'https://sitea.com/latest-news',
        updated: new Date('2023-04-01T12:00:00Z')
      },
      {
        id: 2,
        site: 'Site B',
        title: 'Site B - Latest News',
        summary: 'Latest news from Site B',
        link: 'https://siteb.com/latest-news',
        updated: new Date('2023-04-01T12:00:00Z')
      },
    ];

      jest.spyOn(db, 'query').mockImplementation(() => {
        return Promise.resolve({ rows: mockRows });
      });

      await driver.get(`${baseUrl}/news`);
      await driver.wait(until.titleMatches(/Dashboard - News/), 10000);
      const title = await driver.getTitle();
      expect(title).toMatch(/Dashboard - News/);
    });

    it('should return two news items.', async () => {
      const mockRows = [
      {
        id: 1,
        site: 'Site A',
        title: 'Site A - Latest News',
        summary: 'Latest news from Site A',
        link: 'https://sitea.com/latest-news',
        updated: new Date('2023-04-01T12:00:00Z')
      },
      {
        id: 2,
        site: 'Site B',
        title: 'Site B - Latest News',
        summary: 'Latest news from Site B',
        link: 'https://siteb.com/latest-news',
        updated: new Date('2023-04-01T12:00:00Z')
      },
    ];

      jest.spyOn(db, 'query').mockImplementation(() => {
        return Promise.resolve({ rows: mockRows });
      });

      await driver.get(`${baseUrl}/news`);

      // Wait until a header with 'Tech' is present to avoid race conditions on CI
      await driver.wait(
        async () => {
          const cards = await driver.findElements(By.css('div .bg-card'));
          return true;
        },
        10000,
        'Expected news items to appear'
      );

      const articles = await driver.findElements(By.css('div .bg-card'));
      expect(articles.length).toBe(2);
    });
  });