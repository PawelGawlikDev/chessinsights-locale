import { readdir, readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const localeFilePattern = /^[a-z]{2,3}(?:_[A-Za-z0-9]{2,3})?\.json$/;
const errors = [];
const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const tokens = (message) =>
  [
    ...new Set(
      message.replaceAll("$$", "").match(/\$\d+|\$[a-z0-9_]+\$/gi) ?? []
    )
  ]
    .map((token) => token.toLowerCase())
    .sort()
    .join(",");

const validateCatalog = async (directory) => {
  const files = (await readdir(directory))
    .filter((file) => localeFilePattern.test(file))
    .sort();
  const locales = new Map();
  for (const file of files) {
    try {
      const messages = JSON.parse(
        await readFile(new URL(file, directory), "utf8")
      );
      if (!isObject(messages) || !Object.keys(messages).length) {
        throw new Error("expected a non-empty object of messages");
      }
      for (const [key, entry] of Object.entries(messages)) {
        if (!/^[a-z0-9_@]+$/i.test(key)) {
          errors.push(
            `${directory.pathname}${file}: invalid message key "${key}"`
          );
        }
        if (
          !isObject(entry) ||
          typeof entry.message !== "string" ||
          !entry.message.trim()
        ) {
          errors.push(
            `${directory.pathname}${file}: "${key}" must have a non-empty message`
          );
        }
      }
      locales.set(file, messages);
    } catch (error) {
      errors.push(`${directory.pathname}${file}: ${error.message}`);
    }
  }
  const source = locales.get("en.json");
  if (!source) errors.push(`${directory.pathname}en.json is required`);
  else {
    for (const [file, messages] of locales) {
      if (file === "en.json") continue;
      for (const [key, entry] of Object.entries(source)) {
        if (!Object.hasOwn(messages, key)) {
          errors.push(`${directory.pathname}${file}: missing key "${key}"`);
          continue;
        }
        const translated = messages[key];
        if (
          typeof entry?.message === "string" &&
          typeof translated?.message === "string" &&
          tokens(entry.message) !== tokens(translated.message)
        )
          errors.push(
            `${directory.pathname}${file}: "${key}" must preserve message placeholders`
          );
        if (
          JSON.stringify(entry?.placeholders ?? {}) !==
          JSON.stringify(translated?.placeholders ?? {})
        )
          errors.push(
            `${directory.pathname}${file}: "${key}" must preserve placeholder definitions`
          );
      }
      for (const key of Object.keys(messages)) {
        if (!Object.hasOwn(source, key))
          errors.push(`${directory.pathname}${file}: unknown key "${key}"`);
      }
    }
  }
  return `${locales.size} locales (${Object.keys(source ?? {}).length} messages each)`;
};

const extension = await validateCatalog(root);
const desktop = await validateCatalog(new URL("../desktop/", import.meta.url));

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated extension: ${extension}; desktop: ${desktop}.`);
}
