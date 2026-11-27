import express from "express";

export const createRouter = () => {
  const router = express.Router();

  const urlMap = new Map<string, { id: number; shortened: string }>();
  const codeMap = new Map<string, { id: number; url: string }>();

  router.post("/shorten-url", (req, res) => {
    const url = req.body.url as string;
    const mappedUrl = urlMap.get(url);
    if (mappedUrl) return res.json({ url: mappedUrl.shortened });

    const id = urlMap.size + 1;
    const shortened = generateShortenedUrl(id);
    urlMap.set(url, { id, shortened: shortened.url });
    codeMap.set(shortened.code, { id, url });

    res.statusCode = 201;
    res.json({ url: shortened.url });
  });

  router.get("/:shortenedCode", (req, res) => {
    const shortenedCode = req.params.shortenedCode;

    res.json({ url: codeMap.get(shortenedCode)?.url });
  });

  return router;
};

const CHAR_0 = "0".charCodeAt(0); // 48
const CHAR_A_UPPER = "A".charCodeAt(0); // 65
const CHAR_A_LOWER = "a".charCodeAt(0); // 97

const BASE = 62n;
const MIN_LEN = 5;
const MAX_LEN = 10;
const MAX_ID = BASE ** BigInt(MAX_LEN) - 1n;

const digitToCharBase62 = (digit: number): string => {
  if (digit < 10) return String.fromCharCode(CHAR_0 + digit);
  if (digit < 36) return String.fromCharCode(CHAR_A_UPPER + (digit - 10));

  return String.fromCharCode(CHAR_A_LOWER + (digit - 36));
};

const generateShortenedUrl = (id: number): { url: string; code: string } => {
  if (!Number.isSafeInteger(id) || id < 0)
    throw new RangeError("ID must be greater than 0.");

  let value = BigInt(id);

  if (value < 0n || value > MAX_ID)
    throw new RangeError(`ID out of range (0 - ${MAX_ID}).`);

  let code = "";

  do {
    const remainder = Number(value % BASE);
    code = digitToCharBase62(remainder) + code;
    value /= BASE;
  } while (value > 0n);

  const shortenedCode = code.padStart(MIN_LEN, "0");

  return { url: `http://localhost:3000/${shortenedCode}`, code: shortenedCode };
};
