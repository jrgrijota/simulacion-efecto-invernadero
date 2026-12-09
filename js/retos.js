// RETOS de la escena «Efecto invernadero». Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js. Sin álbum.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-efecto-invernadero-retos',
    retos: [
        { id: 'doble', txt: 'Lleva la Tierra al equilibrio con el doble de CO₂ que en 1750. ¿Cuántos grados sube?', pista: 'Pulsa «Doble» y espera, o pulsa «Ir al equilibrio».' },
        { id: 'foton', txt: 'Sigue un fotón hasta que salga al espacio después de 3 absorciones o más.', pista: 'Con más CO₂ es más fácil.' },
        { id: 'ozono', txt: 'Enciende «Luz UV y ozono». ¿Cambia la temperatura de la Tierra?', pista: 'Espera unos segundos y mira la lectura.' },
        { id: 'helada', txt: 'Quita todos los gases de efecto invernadero. ¿A qué temperatura se queda la Tierra?', pista: 'Pulsa «Sin gases» y espera al equilibrio.' },
        { id: 'dejan', txt: 'En el tubo, encuentra los dos gases que dejan pasar todo el infrarrojo.', pista: 'Juntos son el 99 % del aire.' },
        { id: 'uv', txt: 'En el tubo, descubre qué gas frena la luz ultravioleta.', pista: 'Cambia la luz del foco y prueba los gases.' },
    ],
});
