/* Genera demo.html: un único archivo autocontenido con la web pública,
   el área de socios y la app Android. No usa red ni ficheros externos. */
const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const leer = p => fs.readFileSync(path.join(raiz, p), "utf8");
const b64 = s => Buffer.from(s, "utf8").toString("base64");

let shell = leer("scripts/demo-shell.html");

const piezas = [
  ["__CSS_B64__", leer("prototipo/assets/estilos.css")],
  ["__JS_B64__", leer("prototipo/assets/app.js")],
  ["__WEB_B64__", leer("prototipo/index.html")],
  ["__SOCIOS_B64__", leer("prototipo/socios.html")],
  ["__APP_B64__", leer("prototipo/app-android.html")]
];

for (const [token, contenido] of piezas) {
  if (!shell.includes(token)) throw new Error("Falta el token " + token);
  shell = shell.replace(token, b64(contenido));
}

const salida = path.join(raiz, "demo.html");
fs.writeFileSync(salida, shell, "utf8");
console.log("demo.html generado:", Math.round(Buffer.byteLength(shell, "utf8") / 1024) + " KB");
