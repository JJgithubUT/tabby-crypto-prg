// cifrados.js
const crypto = require("crypto");
const readline = require("readline");

// Configuración de interfaz de consola
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Función para preguntar datos
function preguntar(pregunta) {
  return new Promise((resolve) => {
    rl.question(pregunta, (respuesta) => resolve(respuesta));
  });
}

/* =======================================================
   CIFRADO AES-256
   ======================================================= */
function aes256_encrypt(text, password) {
  const key = crypto.createHash('sha256').update(password).digest();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted; // guardamos IV junto al cifrado
}

function aes256_decrypt(encryptedText, password) {
  const [ivHex, encrypted] = encryptedText.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const key = crypto.createHash('sha256').update(password).digest();
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

/* =======================================================
   CIFRADO CÉSAR
   ======================================================= */
function cesar_encrypt(text, shift) {
  return text.replace(/[a-zA-Z]/g, (char) => {
    const start = char === char.toUpperCase() ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - start + shift) % 26) + start);
  });
}

function cesar_decrypt(text, shift) {
  return cesar_encrypt(text, (26 - shift) % 26);
}

/* =======================================================
   INTERFAZ PRINCIPAL
   ======================================================= */
async function main() {
  console.log("=== SISTEMA DE CIFRADO ===");
  console.log("1. AES-256");
  console.log("2. Cifrado César");
  const tipo = await preguntar("Selecciona tipo de cifrado (1/2): ");

  if (tipo === "1") {
    const opcion = await preguntar("¿Deseas cifrar o descifrar? (c/d): ");
    const texto = await preguntar("Introduce el texto: ");
    const password = await preguntar("Introduce la contraseña: ");

    if (opcion.toLowerCase() === "c") {
      const cifrado = aes256_encrypt(texto, password);
      console.log("\n🔒 Texto cifrado AES-256:\n", cifrado);
    } else {
      try {
        const descifrado = aes256_decrypt(texto, password);
        console.log("\n🔓 Texto descifrado:\n", descifrado);
      } catch (e) {
        console.log("⚠️ Error al descifrar. Contraseña incorrecta o texto inválido.");
      }
    }

  } else if (tipo === "2") {
    const opcion = await preguntar("¿Deseas cifrar o descifrar? (c/d): ");
    const texto = await preguntar("Introduce el texto: ");
    const shift = parseInt(await preguntar("Introduce el desplazamiento (número): "), 10);

    if (opcion.toLowerCase() === "c") {
      console.log("\n🔒 Texto cifrado César:\n", cesar_encrypt(texto, shift));
    } else {
      console.log("\n🔓 Texto descifrado:\n", cesar_decrypt(texto, shift));
    }

  } else {
    console.log("Opción no válida.");
  }

  rl.close();
}

main();
