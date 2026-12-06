// Reglas de la membresía KiKOI. Cambia umbrales y bonos aquí; las pantallas leen este archivo.
//
// visitsGoal: pedidos del mes en curso (sales-history.monthly_visits) para alcanzar el nivel.
// Cada nivel entrega una tarjeta sorpresa: al descubrirla sale un artículo del menú de hoy
// en $0 (solo Sucursal o PickUp).
// bonusPoints: KiKOI Points de bono al alcanzar el nivel. La app NO los acredita: deben
//              salir de un job del backend (ver PROPUESTA_MEMBRESIA.md).
//
// rewardValidDays: días para descubrir y pedir la tarjeta, contados desde que el cliente alcanza el nivel.
// rewardPoolMaxPrice: la tarjeta solo puede regalar artículos con ese precio o menos.
//                     null = cualquier artículo del menú de hoy.
// bonusPointsEnabled: enciéndelo solo cuando el backend ya acredite los bonos.
export const rewardValidDays = 2;
// rewardFromLevel: primer nivel que entrega tarjeta sorpresa (1 = todos los niveles).
export const rewardFromLevel = 1;
export const rewardPoolMaxPrice = 100;
export const bonusPointsEnabled = false;

export const MEMBERSHIP_LEVELS = [
	{ level: 1, name: 'Primer sorbo', visitsGoal: 1, bonusPoints: 0, icon: 'coffee' },
	{ level: 2, name: 'Café frecuente', visitsGoal: 3, bonusPoints: 5, icon: 'mug' },
	{ level: 3, name: 'Fan KiKOI', visitsGoal: 5, bonusPoints: 10, icon: 'cookie' },
	{ level: 4, name: 'Embajador', visitsGoal: 8, bonusPoints: 15, icon: 'sandwich' },
	{ level: 5, name: 'Leyenda', visitsGoal: 12, bonusPoints: 25, icon: 'gift' },
];

// Nivel según visitas del mes (sales-history.monthly_visits).
export const resolveLevel = (visits) => {
	let level = 1;
	MEMBERSHIP_LEVELS.forEach(step => {
		if (visits >= step.visitsGoal) level = step.level;
	});
	return level;
};
