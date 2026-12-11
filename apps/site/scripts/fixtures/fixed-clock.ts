/**
 * Test preload (`bun --preload`): sets the clock to `SITE_TEST_NOW`, so a test
 * build shows any date taken from the build time (`build.test.ts`).
 */
const now = Date.parse(process.env.SITE_TEST_NOW ?? "");
if (Number.isNaN(now)) throw new Error("SITE_TEST_NOW must be an ISO date");

const RealDate = Date;

class FixedDate extends RealDate {
  constructor(...args: ConstructorParameters<typeof Date> | []) {
    if (args.length === 0) super(now);
    else super(...(args as ConstructorParameters<typeof Date>));
  }

  static override now(): number {
    return now;
  }
}

globalThis.Date = FixedDate as DateConstructor;
