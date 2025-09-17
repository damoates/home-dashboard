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

  describe('Home', () => {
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

    it("should have the title 'Dashboard - Home'", async () => {
      const mockRows = [
        {
          id: 1,
          name: 'Site A',
          categoryid: 10,
          categoryname: 'News',
          url: 'https://sitea.com',
          feedurl: 'https://sitea.com/feed',
          iconurl: 'htt[s://sitea.com/favicon.ico',
        },
        {
          id: 2,
          name: 'Site B',
          categoryid: 20,
          categoryname: 'Tech',
          url: 'https://siteb.com',
          feedurl: null,
          iconurl: null,
        },
      ];

      jest.spyOn(db, 'query').mockImplementation(() => {
        return Promise.resolve({ rows: mockRows });
      });

      await driver.get(`${baseUrl}/home`);
      await driver.wait(until.titleMatches(/Dashboard - Home/), 10000);
      const title = await driver.getTitle();
      expect(title).toMatch(/Dashboard - Home/);
    });

    it('should have a category called Tech.', async () => {
      const mockRows = [
        {
          id: 1,
          name: 'Site A',
          categoryid: 10,
          categoryname: 'News',
          url: 'https://sitea.com',
          feedurl: 'https://sitea.com/feed',
          iconurl: 'htt[s://sitea.com/favicon.ico',
        },
        {
          id: 2,
          name: 'Site B',
          categoryid: 20,
          categoryname: 'Tech',
          url: 'https://siteb.com',
          feedurl: null,
          iconurl: null,
        },
      ];

      jest.spyOn(db, 'query').mockImplementation(() => {
        return Promise.resolve({ rows: mockRows });
      });

      await driver.get(`${baseUrl}/home`);

      // Wait until a header with 'Tech' is present to avoid race conditions on CI
      await driver.wait(
        async () => {
          const headers = await driver.findElements(By.tagName('h1'));
          const texts = await Promise.all(
            headers.map((el: any) => el.getText())
          );
          return texts.includes('Tech');
        },
        10000,
        'Expected a category called Tech to appear'
      );

      const categories = await driver.findElements(By.tagName('h1'));
      const categoryNames: string[] = await Promise.all(
        categories.map((c: any) => c.getText())
      );
      expect(categoryNames).toContain('Tech');
    });
  });