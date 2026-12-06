const WIDTH = 576;

const font = (size, weight = 400) =>
	`${weight} ${size}px Inter, -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif`;

const fitText = (ctx, value, maxWidth) => {
	const text = String(value ?? '');
	if (ctx.measureText(text).width <= maxWidth) return text;

	let clipped = text;
	while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
		clipped = clipped.slice(0, -1);
	}
	return `${clipped}…`;
};

const roundedRect = (ctx, x, y, width, height, radius) => {
	ctx.beginPath();
	ctx.moveTo(x + radius, y);
	ctx.lineTo(x + width - radius, y);
	ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
	ctx.lineTo(x + width, y + height - radius);
	ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
	ctx.lineTo(x + radius, y + height);
	ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
	ctx.lineTo(x, y + radius);
	ctx.quadraticCurveTo(x, y, x + radius, y);
	ctx.closePath();
	ctx.fill();
};

/**
 * Ticket de cliente: usa únicamente los datos que ve el usuario en la web.
 * Nebula conserva su desglose fiscal para el POS; este PNG no muestra taxes
 * ni `total_amount`, solo productos + envío.
 */
export const createOrderTicketBlob = ({
	orderCode,
	customerName,
	orderType,
	items = [],
	subtotal = 0,
	discountAmount = 0,
	envioCost = 0,
	totalAmount = 0,
}) => new Promise((resolve) => {
	const itemHeight = items.length ? items.length * 54 : 56;
	const height = 500 + itemHeight;
	const canvas = document.createElement('canvas');
	canvas.width = WIDTH;
	canvas.height = height;
	const ctx = canvas.getContext('2d');

	const draw = (value, x, y, { size = 14, weight = 400, color = '#1D1D1F', align = 'left' } = {}) => {
		ctx.font = font(size, weight);
		ctx.fillStyle = color;
		ctx.textAlign = align;
		ctx.fillText(String(value ?? ''), x, y);
	};

	ctx.fillStyle = '#FFFFFF';
	ctx.fillRect(0, 0, WIDTH, height);

	ctx.fillStyle = '#006675';
	ctx.fillRect(0, 0, WIDTH, 104);
	draw('KiKOI Coffee', 28, 46, { size: 28, weight: 700, color: '#FFFFFF' });
	draw('Ticket de orden', 28, 78, { size: 15, weight: 600, color: '#FFFFFF' });
	draw(orderType || 'Sucursal', WIDTH - 28, 78, { size: 14, weight: 600, color: '#FFFFFF', align: 'right' });

	ctx.fillStyle = 'rgba(0, 102, 117,0.10)';
	roundedRect(ctx, 28, 124, WIDTH - 56, 94, 18);
	draw('CÓDIGO DE ORDEN', 48, 154, { size: 11, weight: 700, color: '#6E6E73' });
	draw(orderCode || '', 48, 194, { size: 36, weight: 800, color: '#1D1D1F' });

	let y = 256;
	if (customerName) {
		draw(`Cliente: ${customerName}`, 28, y, { size: 13, color: '#6E6E73' });
		y += 24;
	}

	draw('Tu pedido', 28, y + 12, { size: 15, weight: 700 });
	y += 42;

	if (!items.length) {
		draw('Detalles del pedido', 28, y + 8, { size: 13, color: '#6E6E73' });
		y += 44;
	}

	items.forEach((item) => {
		const unitPrice = Number(item.finalPrice || item.price) || 0;
		const qty = Number(item.qty) || 1;
		const variants = item.variants?.length
			? item.variants.map(variant => variant.option).join(' · ')
			: '';

		ctx.font = font(15, 600);
		draw(fitText(ctx, `${qty}x ${item.name}`, 330), 28, y, { size: 15, weight: 600 });
		draw(`$${(unitPrice * qty).toFixed(2)}`, WIDTH - 28, y, {
			size: 15,
			weight: 700,
			align: 'right',
		});
		y += 20;

		if (variants) {
			ctx.font = font(12, 400);
			draw(fitText(ctx, variants, 330), 28, y, { size: 12, color: '#6E6E73' });
		}
		y += 34;
	});

	const totalsY = Math.max(y + 10, height - 170);
	ctx.fillStyle = '#F5F5F7';
	ctx.fillRect(28, totalsY, WIDTH - 56, 1);

	let rowY = totalsY + 30;
	draw('Subtotal', 28, rowY, { size: 14, color: '#6E6E73' });
	draw(`$${Number(subtotal).toFixed(2)}`, WIDTH - 28, rowY, {
		size: 14,
		weight: 600,
		align: 'right',
	});
	rowY += 28;

	if (Number(discountAmount) > 0) {
		draw('Descuento', 28, rowY, { size: 14, color: '#006675' });
		draw(`-$${Number(discountAmount).toFixed(2)}`, WIDTH - 28, rowY, {
			size: 14,
			weight: 600,
			color: '#006675',
			align: 'right',
		});
		rowY += 28;
	}

	if (Number(envioCost) > 0) {
		draw('Envío', 28, rowY, { size: 14, color: '#6E6E73' });
		draw(`$${Number(envioCost).toFixed(2)}`, WIDTH - 28, rowY, {
			size: 14,
			weight: 600,
			align: 'right',
		});
		rowY += 28;
	}

	const totalY = rowY + 14;
	draw('Total', 28, totalY, { size: 17, weight: 700 });
	draw(`$${Number(totalAmount).toFixed(2)}`, WIDTH - 28, totalY, {
		size: 24,
		weight: 800,
		color: '#006675',
		align: 'right',
	});

	draw('Paga en el punto de venta · Muestra este ticket en barra', WIDTH / 2, height - 24, {
		size: 12,
		color: '#6E6E73',
		align: 'center',
	});

	canvas.toBlob(blob => resolve(blob), 'image/png');
});
