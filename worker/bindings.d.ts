// Cloudflare exposes this SQLite namespace on ctx.exports.
export {};
declare global {
  namespace Cloudflare {
    interface GlobalProps {
      mainModule: typeof import('./index');
      durableNamespaces: 'Progress';
    }
  }
}
