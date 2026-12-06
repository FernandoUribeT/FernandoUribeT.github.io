'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
// Literal baseline captured from the service pages before the redesign.
const baseline = {
  "servicios/index.html": {
    "headings": [
      "Software que le quita trámite a tu negocio.",
      "Servicios y rangos de precio",
      "Facturación electrónica",
      "Expedientes digitales",
      "Operación y logística",
      "Sitios y sistemas a medida",
      "Automatización de procesos",
      "Soporte y mantenimiento",
      "Pruébalo tú mismo, ahora",
      "Preguntas frecuentes",
      "Cuéntame qué te está costando tiempo."
    ],
    "paras": [
      "MANZANILLO, COLIMA · A TODO MÉXICO",
      "Facturación electrónica, expedientes digitales y sistemas de operación para empresas mexicanas. Construidos por alguien que ya los hizo en producción, no en un curso.",
      "Escanéalo y se abre WhatsApp conmigo, al +52 565 930 4558. Este código no sale de ninguna librería: lo genera un codificador que escribí desde cero.",
      "QUÉ PUEDO HACER POR TI",
      "Los rangos son de arranque y sirven para orientarte. El número final depende de qué tan grande es tu operación — te lo digo en la primera llamada, sin compromiso.",
      "Que tu sistema emita CFDI 4.0 y Carta Porte solo, sin capturar dos veces ni pelear con el SAT.",
      "Tus proveedores suben su documentación y el sistema revisa que esté completa, vigente y que sea de quien dice ser.",
      "Programación de viajes, revisión de unidades y control de flota, con las reglas de tu negocio aplicadas antes de guardar.",
      "Desde una página que explique bien a qué te dedicas, hasta un sistema interno para dejar de trabajar en Excel.",
      "Esa tarea que alguien hace a mano todos los días: copiar datos, revisar un portal, mandar reportes.",
      "Para que lo que ya funciona siga funcionando cuando el SAT cambie las reglas o crezca tu operación.",
      "NO TIENES QUE CREERME",
      "Casi todos los que ofrecen esto te enseñan capturas de pantalla. Estas son recreaciones funcionales de módulos que construí en producción. Ábrelas, úsalas, rómpelas.",
      "ANTES DE QUE PREGUNTES",
      "Un sitio informativo, de una a dos semanas. Un sistema de facturación, de tres a seis semanas según qué tanto haya que conectar. Un sistema de operación completo puede tomar dos o tres meses. Te doy una fecha antes de empezar y te aviso si algo la mueve.",
      "La mitad al arrancar y la mitad al entregar. En proyectos largos lo partimos por etapas, y cada etapa se paga cuando ya la puedes usar. Facturo, así que lo puedes deducir.",
      "Casi siempre sí. Lo primero que reviso es qué usas hoy, porque casi nunca conviene tirar lo que ya funciona. Si tu sistema permite conectarse, lo conectamos. Si no, te digo de frente qué implica cambiarlo.",
      "Pasa, y va a seguir pasando. Por eso construyo la parte de facturación separada del resto: cuando cambia la normativa se ajusta esa pieza sin tocar lo demás. Si tienes mantenimiento contratado, la actualización entra ahí.",
      "Vivo en Manzanillo y aquí puedo verte en persona, que para arrancar ayuda mucho. Pero trabajo con toda la República de forma remota — la facturación electrónica es igual en Colima que en Monterrey.",
      "Tú. Al entregar te doy el código completo y la documentación para que cualquier otro desarrollador pueda continuarlo. No quiero clientes atrapados, quiero clientes que regresen porque quieren.",
      "Entrego por etapas justo para eso: en cada corte ves algo funcionando antes de pagar la siguiente. Si a la primera etapa no te convence cómo va, paramos ahí y no me debes el resto.",
      "Sin compromiso y sin tecnicismos. Si lo que necesitas no es lo mío, te digo con quién sí."
    ],
    "links": [
      "https://wa.me/525659304558?text=Hola%20Fernando%2C%20vi%20tu%20sitio%20y%20quiero%20platicar%20sobre%20un%20proyecto.",
      "https://wa.me/525659304558?text=Hola%20Fernando%2C%20quiero%20platicar%20sobre%20un%20proyecto."
    ]
  },
  "servicios/facturacion/index.html": {
    "headings": [
      "Facturación electrónica",
      "¿Qué necesitas timbrar?",
      "Qué incluye",
      "¿Empezamos?",
      "Otros servicios"
    ],
    "paras": [
      "Que tu sistema emita las facturas solo, y que el SAT no te las rechace.",
      "Si hoy capturas la venta en un lado y la factura en otro, estás haciendo el trabajo dos veces y abriendo la puerta a que los datos no coincidan. Cada diferencia entre lo que vendiste y lo que facturaste es un problema que aparece meses después , cuando ya nadie se acuerda.",
      "Conecto tu sistema con un proveedor autorizado por el SAT para que el CFDI salga con los datos que ya tienes capturados. Y antes de enviarlo, el sistema revisa que esté bien — porque un rechazo del SAT cuesta más tiempo que la validación que lo evita.",
      "Escríbeme y platicamos 15 minutos, sin costo y sin compromiso. Si lo que necesitas no es lo mío, te digo con quién sí.",
      "Contesto el mismo día.",
      "De tres a seis semanas, según qué tanto haya que conectar con lo que ya tienes."
    ],
    "links": [
      "https://wa.me/525659304558?text=Hola%20Fernando%2C%20me%20interesa%20facturacion%20para%20mi%20negocio."
    ]
  },
  "servicios/expedientes/index.html": {
    "headings": [
      "Expedientes digitales",
      "¿Qué puede revisar?",
      "Qué incluye",
      "¿Empezamos?",
      "Otros servicios"
    ],
    "paras": [
      "Que el sistema revise la documentación de tus proveedores, no una persona.",
      "Revisar expedientes a mano es lento y, peor, es inconsistente: la misma carpeta pasa un lunes y no pasa un viernes según quién la revise. Y lo que más se cuela no es el documento falso, es el documento equivocado — uno auténtico, pero que no acredita lo que se supone que acredita.",
      "Te doy un ejemplo real que encontré en producción: un acta de nacimiento trae la CURP impresa. Una validación ingenua ve esa CURP y acepta el acta como si fuera identificación oficial. No lo es. Que un documento contenga un dato no significa que sea ese documento.",
      "Escríbeme y platicamos 15 minutos, sin costo y sin compromiso. Si lo que necesitas no es lo mío, te digo con quién sí.",
      "Contesto el mismo día.",
      "De cuatro a ocho semanas. Se puede entregar por etapas para que lo uses antes.",
      "Sube uno de los documentos de ejemplo y cambia entre la validación ingenua y la endurecida. Vas a ver cómo una acepta un documento ajeno y la otra lo rechaza explicando por qué."
    ],
    "links": [
      "https://wa.me/525659304558?text=Hola%20Fernando%2C%20me%20interesa%20expedientes%20para%20mi%20negocio."
    ]
  },
  "servicios/operacion/index.html": {
    "headings": [
      "Operación y logística",
      "¿Qué parte de tu operación?",
      "Qué incluye",
      "¿Empezamos?",
      "Otros servicios"
    ],
    "paras": [
      "Que las reglas de tu negocio se apliquen antes de guardar, no después.",
      "La mayoría de los sistemas dejan que capturen cualquier cosa y luego alguien revisa. Eso funciona hasta que el volumen crece. Después el error ya salió, ya se facturó, y corregirlo cuesta diez veces más que haberlo impedido.",
      "Construyo el sistema al revés: si un viaje no se puede asignar porque la unidad tiene una falla crítica, no se asigna — y la pantalla te dice por qué antes de que lo intentes. La regla vive en el sistema, no en la memoria de quien captura.",
      "Escríbeme y platicamos 15 minutos, sin costo y sin compromiso. Si lo que necesitas no es lo mío, te digo con quién sí.",
      "Contesto el mismo día.",
      "De dos a tres meses. Es el más variable: depende del tamaño de tu flota.",
      "Suelta un evento en una fecha pasada. El sistema lo rechaza antes de guardar y te dice por qué. También está la demo de revisión de unidades con el bloqueo automático."
    ],
    "links": [
      "https://wa.me/525659304558?text=Hola%20Fernando%2C%20me%20interesa%20operacion%20para%20mi%20negocio."
    ]
  },
  "servicios/web/index.html": {
    "headings": [
      "Sitios y sistemas a medida",
      "¿Cuál de los dos es tu caso?",
      "Qué incluye",
      "¿Empezamos?",
      "Otros servicios"
    ],
    "paras": [
      "Desde una página que explique bien a qué te dedicas, hasta dejar de trabajar en Excel.",
      "Hay dos problemas distintos que la gente junta. Uno es que tu negocio no aparece cuando alguien lo busca . El otro es que por dentro operas con hojas de cálculo que se mandan por WhatsApp y nadie sabe cuál es la buena.",
      "El primero se resuelve con un sitio rápido, que se vea bien en celular y que diga en dos líneas qué vendes. El segundo se resuelve con un sistema interno. No cuestan lo mismo ni tardan lo mismo, así que lo primero que hago es entender cuál de los dos tienes.",
      "Escríbeme y platicamos 15 minutos, sin costo y sin compromiso. Si lo que necesitas no es lo mío, te digo con quién sí.",
      "Contesto el mismo día.",
      "Una o dos semanas el sitio informativo. Un sistema interno, de cuatro a diez."
    ],
    "links": [
      "https://wa.me/525659304558?text=Hola%20Fernando%2C%20me%20interesa%20web%20para%20mi%20negocio."
    ]
  },
  "servicios/automatizacion/index.html": {
    "headings": [
      "Automatización de procesos",
      "¿Qué se puede automatizar?",
      "Qué incluye",
      "¿Empezamos?",
      "Otros servicios"
    ],
    "paras": [
      "Esa tarea que alguien hace a mano todos los días, hecha sola y con aviso cuando falla.",
      "Casi todo negocio tiene una tarea que se repite: entrar a un portal a ver si publicaron algo, copiar datos de un lado a otro, armar el mismo reporte cada lunes. Se puede automatizar casi siempre, y es lo más barato de empezar y lo que más tiempo devuelve.",
      "Pero lo importante no es que funcione — es que sepa cuándo no funcionó . Distingo entre «no pude llegar a la fuente» y «llegué pero los datos vienen mal»: la primera se reintenta sola, la segunda necesita que una persona la vea. Casi toda automatización reporta ambas igual, y por eso la gente deja de confiar en sus propias alertas.",
      "Escríbeme y platicamos 15 minutos, sin costo y sin compromiso. Si lo que necesitas no es lo mío, te digo con quién sí.",
      "Contesto el mismo día.",
      "De una a tres semanas. Es lo más rápido de ver funcionando.",
      "Automaticé la revisión diaria del Diario Oficial de la Federación. Documenté tres defectos reproducibles del sitio de origen, incluido un certificado de seguridad vencido."
    ],
    "links": [
      "https://wa.me/525659304558?text=Hola%20Fernando%2C%20me%20interesa%20automatizacion%20para%20mi%20negocio."
    ]
  },
  "servicios/soporte/index.html": {
    "headings": [
      "Soporte y mantenimiento",
      "¿Qué incluye el mes?",
      "Qué incluye",
      "¿Empezamos?",
      "Otros servicios"
    ],
    "paras": [
      "Para que lo que ya funciona siga funcionando cuando cambien las reglas.",
      "El software no se termina el día que se entrega. El SAT cambia requisitos, tu operación crece, y algo se rompe un viernes a las seis. Un sistema sin mantenimiento no se queda igual: se va degradando hasta que un día no puedes facturar.",
      "Por eso construyo la parte que cambia —la normativa— separada del resto. Cuando el SAT ajusta algo, se toca esa pieza y ya. Y te entrego el código y la documentación completos: si algún día quieres irte con otro desarrollador, puedes. No quiero clientes atrapados.",
      "Escríbeme y platicamos 15 minutos, sin costo y sin compromiso. Si lo que necesitas no es lo mío, te digo con quién sí.",
      "Contesto el mismo día.",
      "Mensual, sin plazo forzoso. Se contrata aparte del proyecto."
    ],
    "links": [
      "https://wa.me/525659304558?text=Hola%20Fernando%2C%20me%20interesa%20soporte%20para%20mi%20negocio."
    ]
  }
};
const normalize = x => x.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
for (const [page, expected] of Object.entries(baseline)) {
  const html = fs.readFileSync(path.join(__dirname, '..', page), 'utf8');
  test(page + ': chrome and palette', () => {
    for (const asset of ['/demos/demo-tema.css','/demos/demo-controls.css','/servicios/servicios-tema.css','/demos/demo-tema.js','/demos/demo-controls.js','/js/sonido.js']) assert.ok(html.includes(asset), asset);
    for (const fragment of ['class="rejilla-viva"','class="atmos"','class="top"','class="brand"','id="demoA11yButton"','id="demoA11yPanel"','id="sonidoBtn"']) assert.ok(html.includes(fragment), fragment);
    assert.doesNotMatch(html, /fondo-vivo|class="luces"|id="a11yBtn"|#f0b429|#ffd166/i);
  });
  test(page + ': original content and WhatsApp', () => {
    const text = normalize(html.replace(/<style\b[\s\S]*?<\/style>|<script\b[\s\S]*?<\/script>/gi, ' '));
    for (const phrase of [...expected.headings, ...expected.paras]) assert.ok(text.includes(phrase), phrase);
    for (const href of expected.links) assert.ok(html.includes(href), href);
  });
}

test('hero QR draws all 555 modules immediately, including with quiet or reduced motion', () => {
  const html = fs.readFileSync(path.join(__dirname, '../servicios/index.html'), 'utf8');
  const script = html.match(/<script>\s*\/\* Dibuja el QR[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, '');
  for (const quiet of [false, true]) for (const reduced of [false, true]) {
    const cells = [];
    const context = { fillStyle: '', fillRect(...args) { if (this.fillStyle === '#12161e') cells.push(args); } };
    const canvas = { width: 330, height: 330, getContext: () => context };
    const document = { getElementById: () => canvas, documentElement: { classList: { contains: () => quiet } } };
    vm.runInNewContext(script, { document, window: { matchMedia: () => ({ matches: reduced }) }, matchMedia: () => ({ matches: reduced }), requestAnimationFrame() {} });
    assert.equal(cells.length, 555, `quiet=${quiet}, reduced=${reduced}`);
  }
});

test('services headings are generous and body uses the home system font', () => {
  const css = fs.readFileSync(path.join(__dirname, '../servicios/servicios-tema.css'), 'utf8');
  assert.match(css, /--sans:\s*system-ui/);
  assert.match(css, /html\s+\.portada\s+h1\s*\{[^}]*font-size:\s*clamp\(2\.6rem,\s*6vw,\s*5\.2rem\)/);
  assert.match(css, /html\s+\.cab\s+h1\s*\{[^}]*font-size:\s*clamp\(2\.6rem,\s*6vw,\s*5\.2rem\)/);
});
