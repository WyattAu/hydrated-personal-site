/* @ts-self-types="./hydrated_widgets.d.ts" */

export class AudioVisualizer {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        AudioVisualizerFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_audiovisualizer_free(ptr, 0);
    }
    /**
     * @returns {number}
     */
    fft_size() {
        const ret = wasm.audiovisualizer_fft_size(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    frequency_bins() {
        const ret = wasm.audiovisualizer_frequency_bins(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {Float32Array}
     */
    get_frequency_data() {
        const ret = wasm.audiovisualizer_get_frequency_data(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    get_time_data() {
        const ret = wasm.audiovisualizer_get_time_data(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @param {string} canvas_id
     * @param {number} width
     * @param {number} height
     */
    constructor(canvas_id, width, height) {
        const val2 = +width;
        const val3 = +height;
        const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.audiovisualizer_new(ptr0, len0, val2, val3);
        this.__wbg_ptr = ret;
        AudioVisualizerFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @param {Float32Array | number[]} input
     * @returns {Float32Array}
     */
    process_fft(input) {
        const ptr0 = passArrayF32ToWasm0(input, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.audiovisualizer_process_fft(this.__wbg_ptr, ptr0, len0);
        var v2 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v2;
    }
    /**
     * @param {Float32Array | number[]} data
     */
    set_time_data(data) {
        const ptr0 = passArrayF32ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.audiovisualizer_set_time_data(this.__wbg_ptr, ptr0, len0);
    }
}
if (Symbol.dispose) AudioVisualizer.prototype[Symbol.dispose] = AudioVisualizer.prototype.free;

export class Body {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        BodyFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_body_free(ptr, 0);
    }
    /**
     * @param {number} x
     * @param {number} y
     * @param {number} vx
     * @param {number} vy
     * @param {number} mass
     */
    constructor(x, y, vx, vy, mass) {
        const ret = wasm.body_new(x, y, vx, vy, mass);
        this.__wbg_ptr = ret;
        BodyFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @returns {number}
     */
    get mass() {
        const ret = wasm.__wbg_get_body_mass(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    get vx() {
        const ret = wasm.__wbg_get_body_vx(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    get vy() {
        const ret = wasm.__wbg_get_body_vy(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    get x() {
        const ret = wasm.__wbg_get_body_x(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    get y() {
        const ret = wasm.__wbg_get_body_y(this.__wbg_ptr);
        return ret;
    }
    /**
     * @param {number} arg0
     */
    set mass(arg0) {
        wasm.__wbg_set_body_mass(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set vx(arg0) {
        wasm.__wbg_set_body_vx(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set vy(arg0) {
        wasm.__wbg_set_body_vy(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set x(arg0) {
        wasm.__wbg_set_body_x(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set y(arg0) {
        wasm.__wbg_set_body_y(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) Body.prototype[Symbol.dispose] = Body.prototype.free;

export class NBodySimulation {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        NBodySimulationFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_nbodysimulation_free(ptr, 0);
    }
    /**
     * @param {number} x
     * @param {number} y
     * @param {number} vx
     * @param {number} vy
     * @param {number} mass
     */
    add_body(x, y, vx, vy, mass) {
        wasm.nbodysimulation_add_body(this.__wbg_ptr, x, y, vx, vy, mass);
    }
    /**
     * @returns {number}
     */
    body_count() {
        const ret = wasm.nbodysimulation_body_count(this.__wbg_ptr);
        return ret >>> 0;
    }
    clear() {
        wasm.nbodysimulation_clear(this.__wbg_ptr);
    }
    /**
     * @returns {Float64Array}
     */
    get_masses() {
        const ret = wasm.nbodysimulation_get_masses(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * @returns {Float64Array}
     */
    get_positions() {
        const ret = wasm.nbodysimulation_get_positions(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * @param {string} canvas_id
     * @param {number} width
     * @param {number} height
     */
    constructor(canvas_id, width, height) {
        const val2 = +width;
        const val3 = +height;
        const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.nbodysimulation_new(ptr0, len0, val2, val3);
        this.__wbg_ptr = ret;
        NBodySimulationFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @param {number} dt
     */
    set_dt(dt) {
        wasm.nbodysimulation_set_dt(this.__wbg_ptr, dt);
    }
    /**
     * @param {number} g
     */
    set_gravity(g) {
        wasm.nbodysimulation_set_gravity(this.__wbg_ptr, g);
    }
    step() {
        wasm.nbodysimulation_step(this.__wbg_ptr);
    }
}
if (Symbol.dispose) NBodySimulation.prototype[Symbol.dispose] = NBodySimulation.prototype.free;

export class TerrainGenerator {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        TerrainGeneratorFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_terraingenerator_free(ptr, 0);
    }
    /**
     * @param {number} width
     * @param {number} height
     * @param {number} scale
     * @returns {Float64Array}
     */
    generate(width, height, scale) {
        const ret = wasm.terraingenerator_generate(this.__wbg_ptr, width, height, scale);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * @param {number} x
     * @param {number} y
     * @returns {number}
     */
    get_height(x, y) {
        const ret = wasm.terraingenerator_get_height(this.__wbg_ptr, x, y);
        return ret;
    }
    /**
     * @param {number} seed
     * @param {number} octaves
     * @param {number} persistence
     */
    constructor(seed, octaves, persistence) {
        const ret = wasm.terraingenerator_new(seed, octaves, persistence);
        this.__wbg_ptr = ret;
        TerrainGeneratorFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @returns {number}
     */
    octaves() {
        const ret = wasm.terraingenerator_octaves(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    persistence() {
        const ret = wasm.terraingenerator_persistence(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    seed() {
        const ret = wasm.terraingenerator_seed(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @param {number} octaves
     */
    set_octaves(octaves) {
        wasm.terraingenerator_set_octaves(this.__wbg_ptr, octaves);
    }
    /**
     * @param {number} persistence
     */
    set_persistence(persistence) {
        wasm.terraingenerator_set_persistence(this.__wbg_ptr, persistence);
    }
    /**
     * @param {number} scale
     */
    set_scale(scale) {
        wasm.terraingenerator_set_scale(this.__wbg_ptr, scale);
    }
    /**
     * @param {number} seed
     */
    set_seed(seed) {
        wasm.terraingenerator_set_seed(this.__wbg_ptr, seed);
    }
}
if (Symbol.dispose) TerrainGenerator.prototype[Symbol.dispose] = TerrainGenerator.prototype.free;

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_audio_visualizer(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_audio_visualizer(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_backtest(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_backtest(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_boids(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_boids(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_btc_health(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_btc_health(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_ca_explorer(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_ca_explorer(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_cellular_automata(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_cellular_automata(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_climate(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_climate(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_colorblind(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_colorblind(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_correlation(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_correlation(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_double_pendulum(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_double_pendulum(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_fluids(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_fluids(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * wave_type: 0=sine, 1=square, 2=triangle, 3=sawtooth, 4=pulse
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_fourier_viz(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_fourier_viz(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_generative(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_generative(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_gradient_descent(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_gradient_descent(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_kmeans(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_kmeans(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * Lightning Network topology.
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_lightning(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_lightning(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_lorenz(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_lorenz(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * Renders the Mandelbrot set at a given center and zoom level.
 * center_x/center_y: complex-plane coordinates of the viewport center
 * scale: half-width of the visible region in complex plane (smaller = zoomed in)
 * max_iter: iteration cap (higher = more detail when zoomed in)
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_mandelbrot(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_mandelbrot(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_nbody_simulation(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_nbody_simulation(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_network(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_network(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_neural_net(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_neural_net(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_order_book(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_order_book(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_physics(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_physics(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_protein_folding(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_protein_folding(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_reaction_diffusion(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_reaction_diffusion(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_regex_playground(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_regex_playground(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * Sankey flow diagram.
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_sankey(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_sankey(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_solar(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_solar(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * Frequency spectrogram.
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_spectrogram(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_spectrogram(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_terrain_generator(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_terrain_generator(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * Trade flow particle system.
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_trade_flow(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_trade_flow(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 */
export function create_treemap(canvas_id, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_treemap(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_tsne(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_tsne(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * 3D Implied Volatility Surface — rotating wireframe with labeled axes.
 * Shows the classic vol smile/skew shape: high IV at deep ITM/OTM,
 * lower at ATM. Term structure decreases with expiry for equity indices.
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_vol_surface(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_vol_surface(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * Voronoi treemap animation.
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_voronoi(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_voronoi(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 */
export function create_wave(canvas_id, w, h) {
    const val2 = +w;
    const val3 = +h;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_wave(ptr0, len0, val2, val3);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * JSON stats for the coefficient readout: RMS (L2) error of the partial sum
 * vs the ideal wave over 512 samples, the first min(harmonics, 12)
 * (n, amp, phase) triples, and the closed-form series string.
 *
 * Both the ideal wave and the partial sum are evaluated at the same shifted
 * argument (t + time) so the animation phase does not inflate the error;
 * for sine with N >= 1 the error is therefore ~0.
 * @param {number} time
 * @param {number} harmonics
 * @param {number} wave_type
 * @returns {string}
 */
export function fourier_stats(time, harmonics, wave_type) {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.fourier_stats(time, harmonics, wave_type);
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

export function main() {
    wasm.main();
}

/**
 * Walk-forward strategy backtest with slippage + commission.
 * @param {Float64Array | number[]} closes
 * @param {string} strategy
 * @param {Uint32Array | number[]} fasts
 * @param {Uint32Array | number[]} slows
 * @param {number} is_window
 * @param {number} oos_window
 * @param {number} slippage_bps
 * @param {number} commission_bps
 * @returns {string}
 */
export function quant_backtest(closes, strategy, fasts, slows, is_window, oos_window, slippage_bps, commission_bps) {
    let deferred9_0;
    let deferred9_1;
    try {
        const val5 = +is_window;
        const val6 = +oos_window;
        const val7 = +slippage_bps;
        const val8 = +commission_bps;
        let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3;
        try {
            ptr0 = passArrayF64ToWasm0(closes, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(strategy, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passArray32ToWasm0(fasts, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
            ptr3 = passArray32ToWasm0(slows, wasm.__wbindgen_malloc);
            len3 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 4, 4); }
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 4, 4); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_backtest(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, val5, val6, val7, val8);
        deferred9_0 = ret[0];
        deferred9_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred9_0, deferred9_1, 1);
    }
}

/**
 * Black-Litterman portfolio optimization.
 * Combines market equilibrium prior with investor views.
 * @param {Float64Array | number[]} returns
 * @param {number} n_assets
 * @param {number} n_periods
 * @param {Float64Array | number[]} views
 * @param {Float64Array | number[]} picking
 * @param {number} n_views
 * @param {number} risk_free
 * @param {number} tau
 * @returns {string}
 */
export function quant_black_litterman(returns, n_assets, n_periods, views, picking, n_views, risk_free, tau) {
    let deferred9_0;
    let deferred9_1;
    try {
        const val4 = +n_assets;
        const val5 = +n_periods;
        const val6 = +n_views;
        const val7 = +risk_free;
        const val8 = +tau;
        let ptr0, len0, ptr1, len1, ptr2, len2;
        try {
            ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(views, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passArrayF64ToWasm0(picking, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 8, 8); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_black_litterman(ptr0, len0, val4, val5, ptr1, len1, ptr2, len2, val6, val7, val8);
        deferred9_0 = ret[0];
        deferred9_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred9_0, deferred9_1, 1);
    }
}

/**
 * @param {Float64Array | number[]} portfolio_weights
 * @param {Float64Array | number[]} benchmark_weights
 * @param {Float64Array | number[]} portfolio_returns
 * @param {Float64Array | number[]} benchmark_returns
 * @returns {string}
 */
export function quant_brinson(portfolio_weights, benchmark_weights, portfolio_returns, benchmark_returns) {
    let deferred5_0;
    let deferred5_1;
    try {
        let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3;
        try {
            ptr0 = passArrayF64ToWasm0(portfolio_weights, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(benchmark_weights, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passArrayF64ToWasm0(portfolio_returns, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
            ptr3 = passArrayF64ToWasm0(benchmark_returns, wasm.__wbindgen_malloc);
            len3 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 8, 8); }
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 8, 8); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_brinson(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3);
        deferred5_0 = ret[0];
        deferred5_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred5_0, deferred5_1, 1);
    }
}

/**
 * Engle-Granger cointegration test for two price series.
 * Returns JSON: { hedge_ratio, intercept, adf_statistic, half_life, is_cointegrated, z_score }
 * @param {Float64Array | number[]} y
 * @param {Float64Array | number[]} x
 * @returns {string}
 */
export function quant_cointegration(y, x) {
    let deferred3_0;
    let deferred3_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(y, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(x, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_cointegration(ptr0, len0, ptr1, len1);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Component VaR decomposition.
 * @param {Float64Array | number[]} returns
 * @param {number} n_assets
 * @param {number} n_periods
 * @param {Float64Array | number[]} weights
 * @param {number} alpha
 * @returns {string}
 */
export function quant_component_var(returns, n_assets, n_periods, weights, alpha) {
    let deferred6_0;
    let deferred6_1;
    try {
        const val3 = +n_assets;
        const val4 = +n_periods;
        const val5 = +alpha;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(weights, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_component_var(ptr0, len0, val3, val4, ptr1, len1, val5);
        deferred6_0 = ret[0];
        deferred6_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred6_0, deferred6_1, 1);
    }
}

/**
 * Concentration analysis from portfolio weights.
 * Returns JSON: { hhi, normalised_hhi, effective_n, entropy, max_entropy, top5, top10, gini, classification }
 * @param {Float64Array | number[]} weights
 * @returns {string}
 */
export function quant_concentration(weights) {
    let deferred2_0;
    let deferred2_1;
    try {
        const ptr0 = passArrayF64ToWasm0(weights, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_concentration(ptr0, len0);
        deferred2_0 = ret[0];
        deferred2_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
    }
}

/**
 * z, z_cf, var }
 * @param {Float64Array | number[]} returns
 * @param {number} confidence
 * @returns {string}
 */
export function quant_cornish_fisher_var(returns, confidence) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +confidence;
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_cornish_fisher_var(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Correlation matrix from a returns matrix (N assets x T periods, row-major).
 * @param {Float64Array | number[]} returns
 * @param {number} n_assets
 * @param {number} n_periods
 * @returns {string}
 */
export function quant_correlation_matrix(returns, n_assets, n_periods) {
    let deferred4_0;
    let deferred4_1;
    try {
        const val2 = +n_assets;
        const val3 = +n_periods;
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_correlation_matrix(ptr0, len0, val2, val3);
        deferred4_0 = ret[0];
        deferred4_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
    }
}

/**
 * Drawdown analysis from price series.
 * Returns JSON: { underwater, max_drawdown, max_dd_duration, current_drawdown, calmar, ulcer, pain }
 * @param {Float64Array | number[]} prices
 * @param {number} periods_per_year
 * @returns {string}
 */
export function quant_drawdown(prices, periods_per_year) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +periods_per_year;
        const ptr0 = passArrayF64ToWasm0(prices, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_drawdown(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Efficient frontier computation.
 * Returns JSON: {
 *   random: [{ret, risk, sharpe}, ...],
 *   frontier: [{ret, risk, sharpe}, ...],
 *   assets: [{label, ret, risk}, ...],
 *   tangency: {ret, risk, sharpe},
 *   min_variance: {ret, risk}
 * }
 * @param {Float64Array | number[]} returns
 * @param {number} n_assets
 * @param {number} n_periods
 * @param {number} risk_free
 * @param {number} n_random
 * @param {number} n_frontier
 * @param {number} periods_per_year
 * @returns {string}
 */
export function quant_efficient_frontier(returns, n_assets, n_periods, risk_free, n_random, n_frontier, periods_per_year) {
    let deferred8_0;
    let deferred8_1;
    try {
        const val2 = +n_assets;
        const val3 = +n_periods;
        const val4 = +risk_free;
        const val5 = +n_random;
        const val6 = +n_frontier;
        const val7 = +periods_per_year;
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_efficient_frontier(ptr0, len0, val2, val3, val4, val5, val6, val7);
        deferred8_0 = ret[0];
        deferred8_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred8_0, deferred8_1, 1);
    }
}

/**
 * Factor exposure regression (OLS).
 * Returns JSON: { alpha, betas, r_squared, adj_r_squared, f_statistic, t_stats }
 * @param {Float64Array | number[]} y
 * @param {Float64Array | number[]} x
 * @param {number} n_factors
 * @param {number} n_obs
 * @returns {string}
 */
export function quant_factor_regression(y, x, n_factors, n_obs) {
    let deferred5_0;
    let deferred5_1;
    try {
        const val3 = +n_factors;
        const val4 = +n_obs;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(y, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(x, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_factor_regression(ptr0, len0, ptr1, len1, val3, val4);
        deferred5_0 = ret[0];
        deferred5_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred5_0, deferred5_1, 1);
    }
}

/**
 * Forward rate curve from Nelson-Siegel parameters.
 * Derives instantaneous forward rates: f(τ) = d/dτ [τ · y(τ)]
 * @param {Float64Array | number[]} maturities
 * @param {Float64Array | number[]} yields
 * @returns {string}
 */
export function quant_forward_rates(maturities, yields) {
    let deferred3_0;
    let deferred3_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(maturities, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(yields, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_forward_rates(ptr0, len0, ptr1, len1);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Full weighted ETF holdings overlap analysis.
 * @param {string} tickers_a
 * @param {Float64Array | number[]} weights_a
 * @param {string} tickers_b
 * @param {Float64Array | number[]} weights_b
 * @returns {string}
 */
export function quant_full_overlap(tickers_a, weights_a, tickers_b, weights_b) {
    let deferred5_0;
    let deferred5_1;
    try {
        let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3;
        try {
            ptr0 = passStringToWasm0(tickers_a, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(weights_a, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passStringToWasm0(tickers_b, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len2 = WASM_VECTOR_LEN;
            ptr3 = passArrayF64ToWasm0(weights_b, wasm.__wbindgen_malloc);
            len3 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 8, 8); }
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 1, 1); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.quant_full_overlap(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3);
        deferred5_0 = ret[0];
        deferred5_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred5_0, deferred5_1, 1);
    }
}

/**
 * GARCH(1,1) fit and forecast.
 * @param {Float64Array | number[]} returns
 * @param {number} forecast_steps
 * @returns {string}
 */
export function quant_garch(returns, forecast_steps) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +forecast_steps;
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_garch(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Black-Scholes call Greeks across a spot price range.
 * Returns JSON: { spot: [...], delta: [...], gamma: [...], theta: [...], vega: [...], rho: [...] }
 * @param {number} spot_min
 * @param {number} spot_max
 * @param {number} num_points
 * @param {number} strike
 * @param {number} time_to_expiry
 * @param {number} risk_free_rate
 * @param {number} implied_vol
 * @param {boolean} is_call
 * @returns {string}
 */
export function quant_greeks(spot_min, spot_max, num_points, strike, time_to_expiry, risk_free_rate, implied_vol, is_call) {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.quant_greeks(spot_min, spot_max, num_points, strike, time_to_expiry, risk_free_rate, implied_vol, is_call);
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * Holdings overlap analysis (Jaccard index).
 * @param {string} a_json
 * @param {string} b_json
 * @returns {string}
 */
export function quant_holdings_overlap(a_json, b_json) {
    let deferred3_0;
    let deferred3_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(a_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(b_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.quant_holdings_overlap(ptr0, len0, ptr1, len1);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Hierarchical Risk Parity allocation.
 * @param {Float64Array | number[]} returns
 * @param {number} n_assets
 * @param {number} n_periods
 * @returns {string}
 */
export function quant_hrp(returns, n_assets, n_periods) {
    let deferred4_0;
    let deferred4_1;
    try {
        const val2 = +n_assets;
        const val3 = +n_periods;
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_hrp(ptr0, len0, val2, val3);
        deferred4_0 = ret[0];
        deferred4_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
    }
}

/**
 * Black-Scholes implied volatility solver (Newton-Raphson).
 * @param {number} market_price
 * @param {number} spot
 * @param {number} strike
 * @param {number} t
 * @param {number} r
 * @param {boolean} is_call
 * @returns {number}
 */
export function quant_implied_vol(market_price, spot, strike, t, r, is_call) {
    const ret = wasm.quant_implied_vol(market_price, spot, strike, t, r, is_call);
    return ret;
}

/**
 * Kelly criterion analysis from returns.
 * @param {Float64Array | number[]} returns
 * @returns {string}
 */
export function quant_kelly(returns) {
    let deferred2_0;
    let deferred2_1;
    try {
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_kelly(ptr0, len0);
        deferred2_0 = ret[0];
        deferred2_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
    }
}

/**
 * Liquidity analysis from OHLCV data.
 * Returns JSON: { amihud, cs_spread, roll_spread, kyle_lambda, avg_dollar_volume }
 * @param {Float64Array | number[]} highs
 * @param {Float64Array | number[]} lows
 * @param {Float64Array | number[]} closes
 * @param {Float64Array | number[]} volumes
 * @returns {string}
 */
export function quant_liquidity(highs, lows, closes, volumes) {
    let deferred5_0;
    let deferred5_1;
    try {
        let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3;
        try {
            ptr0 = passArrayF64ToWasm0(highs, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(lows, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passArrayF64ToWasm0(closes, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
            ptr3 = passArrayF64ToWasm0(volumes, wasm.__wbindgen_malloc);
            len3 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 8, 8); }
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 8, 8); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_liquidity(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3);
        deferred5_0 = ret[0];
        deferred5_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred5_0, deferred5_1, 1);
    }
}

/**
 * @param {Float64Array | number[]} closes
 * @param {Float64Array | number[]} benchmark_closes
 * @param {number} n_days
 * @returns {string}
 */
export function quant_momentum(closes, benchmark_closes, n_days) {
    let deferred4_0;
    let deferred4_1;
    try {
        const val3 = +n_days;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(closes, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(benchmark_closes, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_momentum(ptr0, len0, ptr1, len1, val3);
        deferred4_0 = ret[0];
        deferred4_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
    }
}

/**
 * Monte Carlo GBM simulation from historical close prices.
 * Returns JSON: { drift, volatility, s0, p5, p25, p50, p75, p95 }
 * @param {Float64Array | number[]} closes
 * @param {number} periods_per_year
 * @param {number} horizon_days
 * @param {number} num_paths
 * @returns {string}
 */
export function quant_montecarlo(closes, periods_per_year, horizon_days, num_paths) {
    let deferred5_0;
    let deferred5_1;
    try {
        const val2 = +periods_per_year;
        const val3 = +horizon_days;
        const val4 = +num_paths;
        const ptr0 = passArrayF64ToWasm0(closes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_montecarlo(ptr0, len0, val2, val3, val4);
        deferred5_0 = ret[0];
        deferred5_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred5_0, deferred5_1, 1);
    }
}

/**
 * { thresholds: [...], omega: [...] }
 * @param {Float64Array | number[]} returns
 * @param {number} points
 * @returns {string}
 */
export function quant_omega_surface(returns, points) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +points;
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_omega_surface(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Pairs trading signal from two cointegrated price series.
 * @param {Float64Array | number[]} y
 * @param {Float64Array | number[]} x
 * @returns {string}
 */
export function quant_pairs_signal(y, x) {
    let deferred3_0;
    let deferred3_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(y, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(x, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_pairs_signal(ptr0, len0, ptr1, len1);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Multi-asset portfolio backtest with periodic rebalancing.
 * @param {Float64Array | number[]} closes
 * @param {number} n_assets
 * @param {number} n_periods
 * @param {string} mode
 * @param {number} rebalance_every
 * @param {number} cost_bps
 * @returns {string}
 */
export function quant_portfolio_backtest(closes, n_assets, n_periods, mode, rebalance_every, cost_bps) {
    let deferred7_0;
    let deferred7_1;
    try {
        const val3 = +n_assets;
        const val4 = +n_periods;
        const val5 = +rebalance_every;
        const val6 = +cost_bps;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(closes, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(mode, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_portfolio_backtest(ptr0, len0, val3, val4, ptr1, len1, val5, val6);
        deferred7_0 = ret[0];
        deferred7_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred7_0, deferred7_1, 1);
    }
}

/**
 * Portfolio backtest v2 with min-variance mode.
 * @param {Float64Array | number[]} closes
 * @param {number} n_assets
 * @param {number} n_periods
 * @param {string} mode
 * @param {number} rebalance_every
 * @param {number} cost_bps
 * @returns {string}
 */
export function quant_portfolio_backtest_v2(closes, n_assets, n_periods, mode, rebalance_every, cost_bps) {
    let deferred7_0;
    let deferred7_1;
    try {
        const val3 = +n_assets;
        const val4 = +n_periods;
        const val5 = +rebalance_every;
        const val6 = +cost_bps;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(closes, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(mode, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_portfolio_backtest_v2(ptr0, len0, val3, val4, ptr1, len1, val5, val6);
        deferred7_0 = ret[0];
        deferred7_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred7_0, deferred7_1, 1);
    }
}

/**
 * Realized volatility decomposition (bipower variation).
 * Returns JSON: { realized_var, bipower_var, continuous_var, jump_var, jump_ratio, annualized_vol, jump_days }
 * @param {Float64Array | number[]} returns
 * @returns {string}
 */
export function quant_realized_vol(returns) {
    let deferred2_0;
    let deferred2_1;
    try {
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_realized_vol(ptr0, len0);
        deferred2_0 = ret[0];
        deferred2_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
    }
}

/**
 * Market regime detection via 2-state Gaussian HMM.
 * Returns JSON: { states_tail, transition, means, variances, probs_tail, current_regime, regime_label }
 * @param {Float64Array | number[]} returns
 * @returns {string}
 */
export function quant_regime(returns) {
    let deferred2_0;
    let deferred2_1;
    try {
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_regime(ptr0, len0);
        deferred2_0 = ret[0];
        deferred2_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
    }
}

/**
 * Risk-adjusted return ratios (Sharpe, Sortino, Calmar, Treynor).
 * @param {Float64Array | number[]} closes
 * @param {number} risk_free
 * @param {number} periods_per_year
 * @returns {string}
 */
export function quant_risk_ratios(closes, risk_free, periods_per_year) {
    let deferred4_0;
    let deferred4_1;
    try {
        const val2 = +risk_free;
        const val3 = +periods_per_year;
        const ptr0 = passArrayF64ToWasm0(closes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_risk_ratios(ptr0, len0, val2, val3);
        deferred4_0 = ret[0];
        deferred4_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
    }
}

/**
 * Rolling multi-factor regression time series.
 * @param {Float64Array | number[]} y
 * @param {Float64Array | number[]} x
 * @param {number} n_factors
 * @param {number} window
 * @param {number} step
 * @returns {string}
 */
export function quant_rolling_factor(y, x, n_factors, window, step) {
    let deferred6_0;
    let deferred6_1;
    try {
        const val3 = +n_factors;
        const val4 = +window;
        const val5 = +step;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(y, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(x, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_rolling_factor(ptr0, len0, ptr1, len1, val3, val4, val5);
        deferred6_0 = ret[0];
        deferred6_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred6_0, deferred6_1, 1);
    }
}

/**
 * Seed the WASM PRNG from JS (use crypto.getRandomValues for entropy).
 * @param {number} s0
 * @param {number} s1
 */
export function quant_seed(s0, s1) {
    wasm.quant_seed(s0, s1);
}

/**
 * Historical stress test on a portfolio.
 * @param {string} symbols_json
 * @param {Float64Array | number[]} weights
 * @returns {string}
 */
export function quant_stress_test(symbols_json, weights) {
    let deferred3_0;
    let deferred3_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(symbols_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(weights, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.quant_stress_test(ptr0, len0, ptr1, len1);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Returns JSON: { cells: [{size, value}], bounds: {smb, hml} }
 * @param {string} loadings_json
 * @returns {string}
 */
export function quant_style_box(loadings_json) {
    let deferred2_0;
    let deferred2_1;
    try {
        const ptr0 = passStringToWasm0(loadings_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_style_box(ptr0, len0);
        deferred2_0 = ret[0];
        deferred2_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
    }
}

/**
 * Fit SVI volatility surface from option quotes.
 * @param {string} slices_json
 * @param {number} k_points
 * @returns {string}
 */
export function quant_svi_surface(slices_json, k_points) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +k_points;
        const ptr0 = passStringToWasm0(slices_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_svi_surface(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Tail dependence (copula) analysis for two return series.
 * Returns JSON: { lower, upper, kendall_tau, spearman_rho }
 * @param {Float64Array | number[]} x
 * @param {Float64Array | number[]} y
 * @returns {string}
 */
export function quant_tail_dependence(x, y) {
    let deferred3_0;
    let deferred3_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(x, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(y, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_tail_dependence(ptr0, len0, ptr1, len1);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * N×N tail dependence matrix (lower tail, 5% level).
 * @param {Float64Array | number[]} returns
 * @param {number} n_assets
 * @param {number} n_periods
 * @returns {string}
 */
export function quant_tail_matrix(returns, n_assets, n_periods) {
    let deferred4_0;
    let deferred4_1;
    try {
        const val2 = +n_assets;
        const val3 = +n_periods;
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_tail_matrix(ptr0, len0, val2, val3);
        deferred4_0 = ret[0];
        deferred4_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
    }
}

/**
 * Value at Risk and Expected Shortfall from a return series.
 * @param {Float64Array | number[]} returns
 * @param {number} alpha
 * @returns {string}
 */
export function quant_var(returns, alpha) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +alpha;
        const ptr0 = passArrayF64ToWasm0(returns, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.quant_var(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Nelson-Siegel yield curve fit.
 * @param {Float64Array | number[]} maturities
 * @param {Float64Array | number[]} yields
 * @returns {string}
 */
export function quant_yield_curve(maturities, yields) {
    let deferred3_0;
    let deferred3_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(maturities, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(yields, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.quant_yield_curve(ptr0, len0, ptr1, len1);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} center_x
 * @param {number} center_y
 * @param {number} scale
 * @param {number} max_iter
 */
export function render_mandelbrot(canvas_id, w, h, center_x, center_y, scale, max_iter) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +center_x;
    const val5 = +center_y;
    const val6 = +scale;
    const val7 = +max_iter;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.render_mandelbrot(ptr0, len0, val2, val3, val4, val5, val6, val7);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {string} data_json
 */
export function update_backtest(canvas_id, width, height, data_json) {
    const val3 = +width;
    const val4 = +height;
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(data_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.update_backtest(ptr0, len0, val3, val4, ptr1, len1);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _t
 */
export function update_boids(canvas_id, w, h, _t) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_t;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_boids(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {string} data_json
 */
export function update_btc_health(canvas_id, width, height, data_json) {
    const val3 = +width;
    const val4 = +height;
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(data_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.update_btc_health(ptr0, len0, val3, val4, ptr1, len1);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _t
 */
export function update_ca_explorer(canvas_id, w, h, _t) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_t;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_ca_explorer(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {number} _time
 */
export function update_cellular_automata(canvas_id, width, height, _time) {
    const val2 = +width;
    const val3 = +height;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_cellular_automata(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {string} csv_data
 */
export function update_climate(canvas_id, width, height, csv_data) {
    const val3 = +width;
    const val4 = +height;
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(csv_data, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.update_climate(ptr0, len0, val3, val4, ptr1, len1);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {string} img_data_json
 */
export function update_colorblind(canvas_id, width, height, img_data_json) {
    const val3 = +width;
    const val4 = +height;
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(img_data_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.update_colorblind(ptr0, len0, val3, val4, ptr1, len1);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {string} data_json
 */
export function update_correlation(canvas_id, width, height, data_json) {
    const val3 = +width;
    const val4 = +height;
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(data_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.update_correlation(ptr0, len0, val3, val4, ptr1, len1);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _t
 */
export function update_double_pendulum(canvas_id, w, h, _t) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_t;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_double_pendulum(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} time
 */
export function update_fluids(canvas_id, w, h, time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_fluids(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * Frequency-domain panel: continuous analytic magnitude envelope A(f) sampled
 * finely (amber curve) plus discrete stem markers + dots at integer n.
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {number} harmonics
 * @param {number} wave_type
 */
export function update_fourier_freq(canvas_id, width, height, harmonics, wave_type) {
    const val2 = +width;
    const val3 = +height;
    const val4 = +harmonics;
    const val5 = +wave_type;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_fourier_freq(ptr0, len0, val2, val3, val4, val5);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * Time-domain panel: ideal waveform (dashed gray) vs partial sum S_N (cyan).
 * `width`/`height` are device pixels (caller passes DPR-scaled dimensions and
 * sizes the canvas element with CSS); text/line widths scale with the device
 * pixel ratio read from the window so output stays crisp on HiDPI screens.
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {number} time
 * @param {number} harmonics
 * @param {number} wave_type
 */
export function update_fourier_time(canvas_id, width, height, time, harmonics, wave_type) {
    const val2 = +width;
    const val3 = +height;
    const val4 = +time;
    const val5 = +harmonics;
    const val6 = +wave_type;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_fourier_time(ptr0, len0, val2, val3, val4, val5, val6);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {number} time
 */
export function update_fourier_viz(canvas_id, width, height, time) {
    const val2 = +width;
    const val3 = +height;
    const val4 = +time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_fourier_viz(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {number} time
 * @param {number} harmonics
 * @param {number} wave_type
 */
export function update_fourier_viz_full(canvas_id, width, height, time, harmonics, wave_type) {
    const val2 = +width;
    const val3 = +height;
    const val4 = +time;
    const val5 = +harmonics;
    const val6 = +wave_type;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_fourier_viz_full(ptr0, len0, val2, val3, val4, val5, val6);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {number} _seed
 * @param {number} _speed
 * @param {number} _density
 * @param {number} _time
 */
export function update_generative(canvas_id, width, height, _seed, _speed, _density, _time) {
    const val2 = +width;
    const val3 = +height;
    const val4 = +_seed;
    const val5 = +_speed;
    const val6 = +_density;
    const val7 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_generative(ptr0, len0, val2, val3, val4, val5, val6, val7);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _time
 */
export function update_gradient_descent(canvas_id, w, h, _time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_gradient_descent(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _t
 */
export function update_kmeans(canvas_id, w, h, _t) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_t;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_kmeans(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _time
 */
export function update_lightning(canvas_id, w, h, _time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_lightning(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _t
 */
export function update_lorenz(canvas_id, w, h, _t) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_t;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_lorenz(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _t
 */
export function update_mandelbrot(canvas_id, w, h, _t) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_t;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_mandelbrot(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {string} data_json
 */
export function update_network(canvas_id, width, height, data_json) {
    const val3 = +width;
    const val4 = +height;
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(data_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.update_network(ptr0, len0, val3, val4, ptr1, len1);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _time
 */
export function update_neural_net(canvas_id, w, h, _time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_neural_net(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {string} data_json
 */
export function update_order_book(canvas_id, width, height, data_json) {
    const val3 = +width;
    const val4 = +height;
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(data_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.update_order_book(ptr0, len0, val3, val4, ptr1, len1);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {number} _time
 */
export function update_physics(canvas_id, width, height, _time) {
    const val2 = +width;
    const val3 = +height;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_physics(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _t
 */
export function update_protein_folding(canvas_id, w, h, _t) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_t;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_protein_folding(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _time
 */
export function update_reaction_diffusion(canvas_id, w, h, _time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_reaction_diffusion(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {string} data_json
 */
export function update_regex_playground(canvas_id, width, height, data_json) {
    const val3 = +width;
    const val4 = +height;
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(data_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.update_regex_playground(ptr0, len0, val3, val4, ptr1, len1);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _time
 */
export function update_sankey(canvas_id, w, h, _time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_sankey(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _t
 */
export function update_solar(canvas_id, w, h, _t) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_t;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_solar(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _time
 */
export function update_spectrogram(canvas_id, w, h, _time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_spectrogram(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _time
 */
export function update_trade_flow(canvas_id, w, h, _time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_trade_flow(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} width
 * @param {number} height
 * @param {string} data_json
 */
export function update_treemap(canvas_id, width, height, data_json) {
    const val3 = +width;
    const val4 = +height;
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(data_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.update_treemap(ptr0, len0, val3, val4, ptr1, len1);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _time
 */
export function update_tsne(canvas_id, w, h, _time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_tsne(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _t
 */
export function update_vol_surface(canvas_id, w, h, _t) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_t;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_vol_surface(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} _time
 */
export function update_voronoi(canvas_id, w, h, _time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +_time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_voronoi(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

/**
 * @param {string} canvas_id
 * @param {number} w
 * @param {number} h
 * @param {number} time
 */
export function update_wave(canvas_id, w, h, time) {
    const val2 = +w;
    const val3 = +h;
    const val4 = +time;
    const ptr0 = passStringToWasm0(canvas_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.update_wave(ptr0, len0, val2, val3, val4);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_boolean_get_4f1baf9a00be3c74: function(arg0) {
            const v = arg0;
            const ret = typeof(v) === 'boolean' ? v : undefined;
            return isLikeNone(ret) ? 0xFFFFFF : ret ? 1 : 0;
        },
        __wbg___wbindgen_is_undefined_be5b34249ff1fc15: function(arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_number_get_934b640d0889af78: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'number' ? obj : undefined;
            getDataViewMemory0().setFloat64((arg0 >>> 0) + 8 * 1, isLikeNone(ret) ? 0 : ret, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, !isLikeNone(ret), true);
        },
        __wbg___wbindgen_string_get_7ce8eee7fd327545: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_arc_df3f7eb77e59876f: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.arc(arg1, arg2, arg3, arg4, arg5);
        }, arguments); },
        __wbg_beginPath_ab690dc0c7efe6dc: function(arg0) {
            arg0.beginPath();
        },
        __wbg_bezierCurveTo_fcaa1adffbe3419a: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
            arg0.bezierCurveTo(arg1, arg2, arg3, arg4, arg5, arg6);
        },
        __wbg_closePath_e9e11e034c5d75a3: function(arg0) {
            arg0.closePath();
        },
        __wbg_devicePixelRatio_90ee4024cee5d5f4: function(arg0) {
            const ret = arg0.devicePixelRatio;
            return ret;
        },
        __wbg_documentElement_5e44e37dd0181a81: function(arg0) {
            const ret = arg0.documentElement;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_document_3b5c3071b43e97ee: function(arg0) {
            const ret = arg0.document;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_ellipse_2f5a9744c2645deb: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
            arg0.ellipse(arg1, arg2, arg3, arg4, arg5, arg6, arg7);
        }, arguments); },
        __wbg_error_757e9472f8410341: function(arg0, arg1) {
            let deferred0_0;
            let deferred0_1;
            try {
                deferred0_0 = arg0;
                deferred0_1 = arg1;
                console.error(getStringFromWasm0(arg0, arg1));
            } finally {
                wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
            }
        },
        __wbg_exec_8624344b5a890df8: function(arg0, arg1, arg2) {
            const ret = arg0.exec(getStringFromWasm0(arg1, arg2));
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_fillRect_e1f0b9915220348b: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.fillRect(arg1, arg2, arg3, arg4);
        },
        __wbg_fillText_89d353a9ad9f4a1a: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4) {
            arg0.fillText(getStringFromWasm0(arg1, arg2), arg3, arg4);
        }, arguments); },
        __wbg_fill_cb36fe21a8d46cd7: function(arg0) {
            arg0.fill();
        },
        __wbg_from_eac91875c8a5ffa4: function(arg0) {
            const ret = Array.from(arg0);
            return ret;
        },
        __wbg_getComputedStyle_3be93eadae0000a9: function() { return handleError(function (arg0, arg1) {
            const ret = arg0.getComputedStyle(arg1);
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        }, arguments); },
        __wbg_getContext_d93f904b714852ae: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.getContext(getStringFromWasm0(arg1, arg2));
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        }, arguments); },
        __wbg_getElementById_7ee213db584f37b0: function(arg0, arg1, arg2) {
            const ret = arg0.getElementById(getStringFromWasm0(arg1, arg2));
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_getPropertyValue_c0aae8b8341401f1: function() { return handleError(function (arg0, arg1, arg2, arg3) {
            const ret = arg1.getPropertyValue(getStringFromWasm0(arg2, arg3));
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        }, arguments); },
        __wbg_get_2080c49015e35254: function() { return handleError(function (arg0, arg1) {
            const ret = Reflect.get(arg0, arg1);
            return ret;
        }, arguments); },
        __wbg_get_d7176cfb76d71114: function(arg0, arg1) {
            const ret = arg0[arg1 >>> 0];
            return ret;
        },
        __wbg_get_unchecked_e6325ad374eff861: function(arg0, arg1) {
            const ret = arg0[arg1 >>> 0];
            return ret;
        },
        __wbg_instanceof_CanvasRenderingContext2d_72a60be8aaadecab: function(arg0) {
            let result;
            try {
                result = arg0 instanceof CanvasRenderingContext2D;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_instanceof_HtmlCanvasElement_89f280683e987b9e: function(arg0) {
            let result;
            try {
                result = arg0 instanceof HTMLCanvasElement;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_instanceof_Window_5cf453f5639aa1a2: function(arg0) {
            let result;
            try {
                result = arg0 instanceof Window;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_length_b03a0fabb109b1e9: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_lineTo_91262b25fb37c461: function(arg0, arg1, arg2) {
            arg0.lineTo(arg1, arg2);
        },
        __wbg_moveTo_b4cd3b0b7e1585a5: function(arg0, arg1, arg2) {
            arg0.moveTo(arg1, arg2);
        },
        __wbg_new_37eb45aaf5eeb820: function() {
            const ret = new Array();
            return ret;
        },
        __wbg_new_7da53f115fb66156: function(arg0, arg1, arg2, arg3) {
            const ret = new RegExp(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3));
            return ret;
        },
        __wbg_new_bb74001155cb8ca8: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_new_with_u8_clamped_array_and_sh_e5d757b60792d996: function() { return handleError(function (arg0, arg1, arg2, arg3) {
            const ret = new ImageData(getClampedArrayU8FromWasm0(arg0, arg1), arg2 >>> 0, arg3 >>> 0);
            return ret;
        }, arguments); },
        __wbg_now_463ac581d2fc7ea3: function() {
            const ret = Date.now();
            return ret;
        },
        __wbg_parse_c3f72b5a24f83c01: function() { return handleError(function (arg0, arg1) {
            const ret = JSON.parse(getStringFromWasm0(arg0, arg1));
            return ret;
        }, arguments); },
        __wbg_push_c9f4893fc209f768: function(arg0, arg1) {
            const ret = arg0.push(arg1);
            return ret;
        },
        __wbg_putImageData_4c8f5c533216d0a0: function() { return handleError(function (arg0, arg1, arg2, arg3) {
            arg0.putImageData(arg1, arg2, arg3);
        }, arguments); },
        __wbg_random_df36b90cd78a7d54: function() {
            const ret = Math.random();
            return ret;
        },
        __wbg_setLineDash_01dfd4d9d06df1ea: function() { return handleError(function (arg0, arg1) {
            arg0.setLineDash(arg1);
        }, arguments); },
        __wbg_set_fillStyle_f2819d67645a21ba: function(arg0, arg1) {
            arg0.fillStyle = arg1;
        },
        __wbg_set_font_aa0c0c514c73a5fa: function(arg0, arg1, arg2) {
            arg0.font = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_globalAlpha_4bdefe001e9c79ce: function(arg0, arg1) {
            arg0.globalAlpha = arg1;
        },
        __wbg_set_height_ae0610d318c3428c: function(arg0, arg1) {
            arg0.height = arg1 >>> 0;
        },
        __wbg_set_lineWidth_12f039d09cd36dad: function(arg0, arg1) {
            arg0.lineWidth = arg1;
        },
        __wbg_set_strokeStyle_c0ecdaf8c4f0942f: function(arg0, arg1) {
            arg0.strokeStyle = arg1;
        },
        __wbg_set_width_5f89a551b5472887: function(arg0, arg1) {
            arg0.width = arg1 >>> 0;
        },
        __wbg_stack_575c4e0918581b9c: function(arg0, arg1) {
            const ret = arg1.stack;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_static_accessor_GLOBAL_THIS_003ee833af9699fc: function() {
            const ret = typeof globalThis === 'undefined' ? undefined : globalThis;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_GLOBAL_e4293fb22cbe77da: function() {
            const ret = typeof global === 'undefined' ? undefined : global;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_SELF_53bb20457401453d: function() {
            const ret = typeof self === 'undefined' ? undefined : self;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_WINDOW_b5e0810bfecb7feb: function() {
            const ret = typeof window === 'undefined' ? undefined : window;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_strokeRect_92ff808375332184: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.strokeRect(arg1, arg2, arg3, arg4);
        },
        __wbg_stroke_19fa3f3ec093bc25: function(arg0) {
            arg0.stroke();
        },
        __wbindgen_generic_0000000000000001: function(arg0) {
            // Cast intrinsic for `F64 -> Externref`.
            const ret = arg0;
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./hydrated_widgets_bg.js": import0,
    };
}

const AudioVisualizerFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_audiovisualizer_free(ptr, 1));
const BodyFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_body_free(ptr, 1));
const NBodySimulationFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_nbodysimulation_free(ptr, 1));
const TerrainGeneratorFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_terraingenerator_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

function getArrayF32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayF64FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
}

function getClampedArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ClampedArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint32ArrayMemory0 = null;
function getUint32ArrayMemory0() {
    if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
        cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
    }
    return cachedUint32ArrayMemory0;
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

let cachedUint8ClampedArrayMemory0 = null;
function getUint8ClampedArrayMemory0() {
    if (cachedUint8ClampedArrayMemory0 === null || cachedUint8ClampedArrayMemory0.byteLength === 0) {
        cachedUint8ClampedArrayMemory0 = new Uint8ClampedArray(wasm.memory.buffer);
    }
    return cachedUint8ClampedArrayMemory0;
}

function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}

function isLikeNone(x) {
    return x === undefined || x === null;
}

function passArray32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getUint32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getFloat32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF64ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 8, 8) >>> 0;
    getFloat64ArrayMemory0().set(arg, ptr / 8);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedFloat32ArrayMemory0 = null;
    cachedFloat64ArrayMemory0 = null;
    cachedUint32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    cachedUint8ClampedArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('hydrated_widgets_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
