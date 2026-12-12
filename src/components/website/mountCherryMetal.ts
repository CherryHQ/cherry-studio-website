import {
  getShaderColorFromString,
  LiquidMetalShapes,
  liquidMetalFragmentShader,
  ShaderFitOptions,
  ShaderMount
} from '@paper-design/shaders'

// The texture is baked from cherry-mark.svg with toProcessedLiquidMetal at 512px.
// Red stores the contour and green stores opacity. Both placements reuse the same asset.
export function mountCherryMetal(host: HTMLElement, texture: HTMLImageElement) {
  const uniforms = {
    u_image: texture,
    u_isImage: true,
    u_shape: LiquidMetalShapes.none,
    u_colorBack: getShaderColorFromString('#00000000'),
    u_colorTint: getShaderColorFromString('#ffd9cf'),
    u_repetition: 2,
    u_softness: 0.1,
    u_shiftRed: 0.3,
    u_shiftBlue: 0.3,
    u_distortion: 0.07,
    u_contour: 0.4,
    u_angle: 70,
    u_fit: ShaderFitOptions.contain,
    u_scale: 0.86,
    u_rotation: 0,
    u_originX: 0.5,
    u_originY: 0.5,
    u_offsetX: 0,
    u_offsetY: 0,
    u_worldWidth: 0,
    u_worldHeight: 0
  }
  return new ShaderMount(host, liquidMetalFragmentShader, uniforms, undefined, 1, 0, 1, 600 * 600, ['u_image'])
}
