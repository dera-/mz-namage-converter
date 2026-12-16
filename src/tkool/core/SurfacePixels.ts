/** Pixel I/O for Akashic's WebGL offscreen surfaces; keep shared GL state intact. */
export function readWebGLPixels(renderer: g.Renderer, x: number, y: number, width: number, height: number): any {
	const internal = renderer as any,
		shared = internal._shared,
		target = internal._renderTarget;
	if (!shared?._context || !target?.texture) return null;
	// Akashic flips the offscreen drawing transform: texture row 0 is logical row 0.
	const gl = shared._context;
	shared._commit();
	const bytes = new Uint8Array(width * height * 4),
		data = new Uint8ClampedArray(bytes.length);
	gl.readPixels(x, y, width, height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
	for (let row = 0; row < height; row++)
		for (let col = 0; col < width; col++) {
			const source = (row * width + col) * 4,
				dest = (row * width + col) * 4,
				alpha = bytes[source + 3];
			for (let channel = 0; channel < 3; channel++)
				data[dest + channel] = alpha ? Math.round((bytes[source + channel] * 255) / alpha) : 0;
			data[dest + 3] = alpha;
		}
	return { width, height, data };
}

export function writeWebGLPixels(renderer: g.Renderer, image: any, x: number, y: number): boolean {
	const internal = renderer as any,
		shared = internal._shared,
		target = internal._renderTarget;
	if (!shared?._context || !target?.texture) return false;
	const gl = shared._context,
		{ width, height, data } = image,
		bytes = new Uint8Array(data.length);
	for (let row = 0; row < height; row++)
		for (let col = 0; col < width; col++) {
			const source = (row * width + col) * 4,
				dest = (row * width + col) * 4,
				alpha = data[source + 3];
			for (let channel = 0; channel < 3; channel++)
				bytes[dest + channel] = Math.round((data[source + channel] * alpha) / 255);
			bytes[dest + 3] = alpha;
		}
	shared._commit();
	const binding = gl.getParameter(gl.TEXTURE_BINDING_2D);
	const flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL),
		premultiply = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
	try {
		gl.bindTexture(gl.TEXTURE_2D, target.texture);
		gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
		gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, width, height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
	} finally {
		gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip);
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
		gl.bindTexture(gl.TEXTURE_2D, binding);
	}
	return true;
}
