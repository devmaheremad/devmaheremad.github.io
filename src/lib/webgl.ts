// Live WebGL only with a real GPU. Software renderers (SwiftShader, llvmpipe: headless browsers, Lighthouse,
// PageSpeed Insights, very old machines) get a lighter version of the scene instead, which costs almost nothing.
let support: boolean | undefined;

export function hasWebGL() {
  if (support === undefined) {
    try {
      const c = document.createElement("canvas");
      const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      const renderer = gl && ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
      // WARP ("Microsoft Basic Render Driver") is a CPU renderer too, but fast enough on real machines: keep it.
      support = !!gl && !/swiftshader|llvmpipe/i.test(renderer);
    } catch {
      support = false;
    }
  }
  return support;
}
