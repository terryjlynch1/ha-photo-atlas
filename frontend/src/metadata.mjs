export function formatGalleryCameraSettings({ aperture, shutter, iso, exposureBias }) {
  const values = [];
  const fNumber = Number(aperture);
  const seconds = Number(shutter);
  const sensitivity = Number(iso);
  if (Number.isFinite(fNumber) && fNumber > 0) values.push(`f/${Number(fNumber.toPrecision(3))}`);
  if (Number.isFinite(seconds) && seconds > 0) {
    const denominator = Math.round(1 / seconds);
    const exposure =
      denominator >= 2 && Math.abs(1 / denominator - seconds) / seconds < 0.02
        ? `1/${denominator}`
        : String(Number(seconds.toPrecision(4)));
    values.push(`${exposure} s`);
  }
  if (Number.isFinite(sensitivity) && sensitivity > 0) values.push(`ISO ${Math.round(sensitivity)}`);
  const biasText = String(exposureBias ?? '').trim();
  const bias = Number(biasText);
  if (biasText && Number.isFinite(bias)) {
    const rounded = Number(bias.toFixed(1));
    values.push(`${rounded > 0 ? '+' : ''}${rounded} EV`);
  }
  return values.join('   ');
}
