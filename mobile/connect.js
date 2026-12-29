// Shows a QR code that opens the app on your phone and gives it the key of the backend.
// The phone keeps the key, so you need this only once
const path = require("node:path");
const { lanNetworkSync } = require("lan-network"); // Expo finds the address for its own QR code with it too
const qrcode = require("qrcode-terminal");

function stop(words) {
  console.error(words);
  process.exit(1);
}

// The status that comes back, or null when nobody answers
const ask = (url, headers) =>
  fetch(url, { headers }).then(
    ({ status }) => status,
    () => null,
  );

async function main() {
  try {
    process.loadEnvFile(path.join(__dirname, "../.env"));
  } catch {
    stop("There is no .env yet. Copy .env.example first.");
  }
  const key = process.env.API_KEY;
  if (!key) {
    stop("There is no API_KEY in .env yet. Make one: openssl rand -hex 32");
  }

  // The way your phone sees this computer. So not localhost: that is the phone itself
  const { address } = lanNetworkSync();
  if ((await ask(`http://${address}:8081/status`)) !== 200) {
    stop("First start the app, in a terminal of its own: npm start");
  }
  const home = await ask(`http://${address}:8000/api/home`, {
    "X-API-Key": key,
  });
  if (home === null) {
    stop(
      "Your phone cannot reach the backend. Start it like this, in the main folder:\n" +
        "uv run uvicorn inbox_pilot.api:app --host 0.0.0.0",
    );
  }
  if (home === 401) {
    stop("The backend still has an old key. Stop it and start it again.");
  }
  if (home !== 200) {
    stop(`The backend has a problem (${home}). Look in its terminal.`);
  }

  const link = `exp://${address}:8081/--/connect?key=${encodeURIComponent(key)}`;
  qrcode.generate(link, { small: true }, (code) => {
    // Always white on black. In a light terminal it would be the other way round, and a phone may not read that
    console.log(code.replace(/^.+$/gm, "\x1b[97;40m$&\x1b[0m"));
    console.log(
      "Scan it with Expo Go. The key is in it, so show it to nobody.",
    );
  });
}

main();
