import express, { type Express } from "express";
import request from "supertest";
import { createRouter } from "./routes";

describe("routes", () => {
  let app: Express;
  const MIN_SHORT_CODE_LENGTH = 5;
  const MAX_SHORT_CODE_LENGTH = 10;

  beforeEach(() => {
    app = express();
    app.use(express.json());

    app.use(createRouter());
  });

  it("returns a shortened url", async () => {
    const url = "https://test.com";
    const res = await request(app).post("/shorten-url").send({ url });

    expect(res.statusCode).toBe(201);
    expect(res.body.url).not.toBe(url);

    const shortened = new URL(res.body.url);
    const shortCode = shortened.pathname.replace("/", "");
    expect(shortCode.length).toBeGreaterThanOrEqual(MIN_SHORT_CODE_LENGTH);
    expect(shortCode.length).toBeLessThanOrEqual(MAX_SHORT_CODE_LENGTH);
  });

  it("returns two different shortened urls", async () => {
    const url1 = "https://test1.com";
    const url2 = "https://test2.com";

    const res1 = await request(app).post("/shorten-url").send({ url: url1 });
    const res2 = await request(app).post("/shorten-url").send({ url: url2 });

    expect(res1.statusCode).toBe(201);
    expect(res1.body.url).not.toBe(url1);
    expect(res2.statusCode).toBe(201);
    expect(res2.body.url).not.toBe(url2);
    expect(res1.body.url).not.toBe(res2.body.url);

    const shortened1 = new URL(res1.body.url);
    const shortCode1 = shortened1.pathname.replace("/", "");
    expect(shortCode1.length).toBeGreaterThanOrEqual(MIN_SHORT_CODE_LENGTH);
    expect(shortCode1.length).toBeLessThanOrEqual(MAX_SHORT_CODE_LENGTH);

    const shortened2 = new URL(res2.body.url);
    const shortCode2 = shortened2.pathname.replace("/", "");
    expect(shortCode2.length).toBeGreaterThanOrEqual(MIN_SHORT_CODE_LENGTH);
    expect(shortCode2.length).toBeLessThanOrEqual(MAX_SHORT_CODE_LENGTH);

    expect(shortCode1).not.toBe(shortCode2);
  });

  it("returns the same shortened url for the same url", async () => {
    const url = "https://test.com";

    const res1 = await request(app).post("/shorten-url").send({ url });
    const res2 = await request(app).post("/shorten-url").send({ url });

    expect(res1.statusCode).toBe(201);
    expect(res1.body.url).not.toBe(url);
    expect(res2.statusCode).toBe(200);
    expect(res2.body.url).not.toBe(url);

    expect(res1.body.url).toBe(res2.body.url);

    const shortened = new URL(res1.body.url);
    const shortCode = shortened.pathname.replace("/", "");
    expect(shortCode.length).toBeGreaterThanOrEqual(MIN_SHORT_CODE_LENGTH);
    expect(shortCode.length).toBeLessThanOrEqual(MAX_SHORT_CODE_LENGTH);
  });

  it("returns the url for a valid shortened url", async () => {
    const url = "https://test.com";

    let res = await request(app).post("/shorten-url").send({ url });
    const shortenedUrl = new URL(res.body.url);
    const shortenedCode = shortenedUrl.pathname.replace("/", "");

    res = await request(app).get(`/${shortenedCode}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.url).toBe(url);
  });
});
