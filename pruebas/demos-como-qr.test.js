'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

// Fixed baseline from the original QR explanations, including inline markup.
const baseline = {
  "qr": [
    {
      "heading": "El contenido pesa más que el código",
      "paragraphs": [
        "La primera versión guardaba una URL: escaneabas la unidad y el teléfono abría una página del sistema. Se veía bien en la oficina. En el patio no: ahí la señal es mala o no hay, y el operador se quedaba viendo una pantalla en blanco esperando que cargara.",
        "Cambié la carga útil a texto plano. Los datos de la unidad viajan dentro del propio código, así que el escáner los muestra en el instante en que lo lee, sin pedirle nada a la red. Prueba el interruptor <b>Texto plano / Una URL</b> y mira la pantalla verde: es la diferencia entre leer la unidad y leer una dirección que todavía tienes que ir a buscar."
      ]
    },
    {
      "heading": "El logo se come la corrección de errores",
      "paragraphs": [
        "Un QR aguanta daño porque lleva redundancia Reed–Solomon. El nivel <code>L</code> tolera cerca del 7% de los datos dañados; el <code>H</code>, cerca del 30%. Poner un logo encima no es decoración: es daño deliberado, y sale del mismo presupuesto que debería cubrir la mugre, un doblez o una impresión pobre.",
        "Por eso el veredicto de arriba no adivina. Cada módulo que tapa el logo pertenece a una palabra de código concreta; el programa vuelve a leer el lienzo ya dibujado, se queda solo con los módulos que de verdad cambiaron de color —un módulo blanco bajo una zona blanca del logo no daña nada—, los agrupa por bloque y compara contra lo que ese bloque puede corregir, que es la mitad de sus palabras de corrección. Sube el logo con el nivel en <code>L</code> y vas a ver el punto exacto donde se rompe."
      ]
    },
    {
      "heading": "Resolución: un módulo borroso es un módulo perdido",
      "paragraphs": [
        "Las etiquetas se imprimen y se plastifican, y viven pegadas a un camión. Al generarlas con pocos píxeles por módulo, el logo salía pixeleado y los bordes de los módulos quedaban a medias entre negro y blanco; el escáner tenía que adivinar y a veces adivinaba mal. Subir la resolución de salida no fue un detalle estético: le devolvió al código el margen de error que ya había pagado con redundancia."
      ]
    },
    {
      "heading": "El bug del logo que mentía sobre lo que era",
      "paragraphs": [
        "Un cliente subió su <code>logo.png</code> y las etiquetas empezaron a salir sin logo, sin ningún error a la vista. El archivo se llamaba <code>.png</code>, pero por dentro era un JPEG: alguien le había cambiado la extensión a mano.",
        "El código confiaba en la extensión del archivo para decidir cómo abrirlo, así que llamaba al lector de PNG con datos JPEG. Fallaba, y fallaba en silencio, porque la llamada venía con el operador <code>@</code> de PHP delante, que se traga el error. Lo cambié a <code>getimagesize()</code>, que mira los bytes reales del archivo en vez de creerle al nombre, apliqué la misma detección en todos los componentes que generaban descargas, y quité las supresiones que habían mantenido el problema invisible. Prueba los dos botones de <b>El logo que sube el cliente</b>."
      ]
    },
    {
      "heading": "Sobre el codificador",
      "paragraphs": [
        "Está escrito desde cero para esta demo, no copiado del sistema del cliente. Implementa modo byte con UTF-8, versiones 1 a 10, los cuatro niveles de corrección, aritmética sobre el campo de Galois GF(256) para Reed–Solomon, entrelazado de bloques, las ocho máscaras y la función de penalización que elige la mejor.",
        "Lo verifiqué antes de publicarlo: la salida se decodifica correctamente con <b>zxing-cpp</b>, que es la implementación de referencia detrás de los escáneres de teléfono, y en las cargas útiles que llenan la capacidad exacta la matriz sale <b>bit a bit idéntica</b> a la de una librería establecida. Un QR que no se escanea sería justo lo contrario de lo que esta página dice saber hacer."
      ]
    }
  ],
  "qr-en": [
    {
      "heading": "The payload matters more than the code",
      "paragraphs": [
        "The first version stored a URL: you scanned the unit and the phone opened a page in the system. It looked fine in the office. It did not in the yard, where the signal is poor or absent, and the driver was left staring at a blank screen waiting for a page to load.",
        "I changed the payload to plain text. The unit&rsquo;s data travels inside the code itself, so the scanner shows it the instant it reads it, without asking anything of the network. Try the <b>Plain text / A URL</b> switch and watch the green screen: it is the difference between reading the unit and reading an address you still have to go and fetch."
      ]
    },
    {
      "heading": "The logo eats your error correction",
      "paragraphs": [
        "A QR survives damage because it carries Reed&ndash;Solomon redundancy. Level <code>L</code> tolerates around 7% of the data being damaged; <code>H</code>, around 30%. Putting a logo on top is not decoration: it is deliberate damage, and it comes out of the same budget that is supposed to cover grime, a crease or a poor print run.",
        "That is why the verdict above does not guess. Every module the logo covers belongs to a specific codeword; the program reads the drawn canvas back, keeps only the modules that actually changed colour &mdash; a white module under a white part of the logo damages nothing &mdash; groups them by block and compares them against what that block can correct, which is half its correction codewords. Push the logo up with the level on <code>L</code> and you will see the exact point where it breaks."
      ]
    },
    {
      "heading": "Resolution: a blurry module is a lost module",
      "paragraphs": [
        "The labels are printed, laminated, and then live stuck to a truck. Generated at a few pixels per module, the logo came out pixelated and the module edges landed halfway between black and white; the scanner had to guess, and sometimes guessed wrong. Raising the output resolution was not a cosmetic detail: it gave the code back the margin it had already paid for in redundancy."
      ]
    },
    {
      "heading": "The bug where the logo lied about what it was",
      "paragraphs": [
        "A client uploaded their <code>logo.png</code> and the labels started coming out with no logo and no visible error at all. The file was named <code>.png</code>, but inside it was a JPEG: someone had renamed the extension by hand.",
        "The code trusted the file extension to decide how to open it, so it called the PNG reader with JPEG data. It failed, and it failed silently, because the call was prefixed with PHP&rsquo;s <code>@</code> operator, which swallows the error. I switched it to <code>getimagesize()</code>, which inspects the file&rsquo;s real bytes instead of believing its name, applied the same detection across every component that generated downloads, and removed the suppressions that had kept the problem invisible. Try the two buttons under <b>The logo the client uploads</b>."
      ]
    },
    {
      "heading": "About the encoder",
      "paragraphs": [
        "It is written from scratch for this demo, not copied from the client&rsquo;s system. It implements byte mode with UTF-8, versions 1 to 10, all four correction levels, Galois field GF(256) arithmetic for Reed&ndash;Solomon, block interleaving, all eight masks and the penalty function that picks the best one.",
        "I verified it before publishing: the output decodes correctly with <b>zxing-cpp</b>, the reference implementation behind phone scanners, and on payloads that fill the capacity exactly the matrix comes out <b>bit for bit identical</b> to that of an established library. A QR that does not scan would be the exact opposite of what this page claims to know how to do."
      ]
    }
  ]
};

for (const [page, originals] of Object.entries(baseline)) {
  const html = fs.readFileSync(`demos/${page}/index.html`, 'utf8');
  const section = html.match(/<section class="notas" id="notas">([\s\S]*?)<\/section>/)[1];
  test(`${page}: five zigzag blocks preserve every original heading and paragraph`, () => {
    assert.match(section, /<div class="como">/);
    const blocks = [...section.matchAll(/<article class="paso-como">([\s\S]*?)<\/article>/g)];
    assert.equal(blocks.length, 5);
    blocks.forEach(([_, block], i) => {
      const text = block.match(/<div class="paso-texto">([\s\S]*?)<\/div>/);
      assert.ok(text);
      assert.deepEqual([...text[1].matchAll(/<h3>([\s\S]*?)<\/h3>/g)].map(m => m[1]), [originals[i].heading]);
      assert.deepEqual([...text[1].matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m => m[1]), originals[i].paragraphs);
      const videos = [...block.matchAll(/<video\b([^>]*)><\/video>/g)];
      assert.equal(videos.length, 1);
      const base = `/video/como/${page}/${i + 1}`;
      for (const attr of [`data-clip="${base}"`, `poster="${base}.webp"`, 'muted', 'loop', 'playsinline', 'preload="none"']) assert.ok(videos[0][1].includes(attr), attr);
      assert.match(videos[0][1], /aria-label="[^"]+"/);
      assert.match(block, /<figure class="paso-clip">/);
    });
  });
  test(`${page}: each clip has small dark and light video and poster files`, () => {
    for (let i = 1; i <= 5; i++) for (const theme of ['', '-claro', '-contraste']) for (const ext of ['webm', 'mp4', 'webp']) {
      const path = `video/como/${page}/${i}${theme}.${ext}`;
      assert.ok(fs.existsSync(path), `missing ${path}`);
      assert.ok(fs.statSync(path).size <= 200 * 1024, `too large: ${path}`);
    }
  });
}
