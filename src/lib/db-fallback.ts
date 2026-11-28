// When MySQL is down, the public site gracefully falls back to bundled data.
// Log that fact once per feature per process instead of flooding dev/prod logs
// with the same ECONNREFUSED stack on every render.

const logged = new Set<string>();

export function logDbFallback(feature: string): void {
  if (logged.has(feature)) return;
  logged.add(feature);
  console.warn(
    `[sunrise] ${feature}: MySQL unavailable — using bundled fallback. ` +
      `Start XAMPP MySQL (D:\\PHP\\mysql_start.bat) to enable live data.`,
  );
}
