declare global {
  namespace App {
    interface Locals {
      /** The signed-in handler: id and JWT claims. Undefined when signed out. */
      handler?: { id: string; claims: { sub: string; [key: string]: unknown } };
    }
  }
}
export {};
