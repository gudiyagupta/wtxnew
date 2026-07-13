// Google Translate DOM guard.
//
// This app loads the Google Translate widget (see language-currency.tsx,
// auth-control.tsx, SellerController.tsx). To show translated copy, Google
// Translate rewrites text nodes into <font> wrappers — detaching the original
// text nodes that React created and still tracks in its fiber tree. On the next
// re-render React calls parent.insertBefore(newNode, referenceNode) or
// parent.removeChild(child) against a node Google Translate already moved, so the
// browser throws:
//   NotFoundError: Failed to execute 'insertBefore' on 'Node':
//   The node before which the new node is to be inserted is not a child of this node.
// ...and the whole app unmounts with a runtime error.
//
// This is a well-known, documented React <-> Google Translate incompatibility.
// The standard mitigation is to make these two DOM methods no-op gracefully when
// the parent/child relationship has ALREADY been broken by an out-of-band
// mutation (which only happens because of Google Translate here). In every normal
// case we delegate to the native method, so React's own DOM ops are unaffected.
//
// Applied once, at module load, before anything renders (imported at the top of
// the root layout).

export function installGoogleTranslateDomGuard(): void {
  if (typeof Node !== 'function' || !Node.prototype) return;

  // Idempotent — Fast Refresh / repeated imports must not stack patches.
  if ((Node.prototype as unknown as { __wtxTranslateGuard?: boolean }).__wtxTranslateGuard) {
    return;
  }
  (Node.prototype as unknown as { __wtxTranslateGuard?: boolean }).__wtxTranslateGuard = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) {
      if (process.env.NODE_ENV !== 'production') {
        // eslint-disable-next-line no-console
        console.warn(
          '[translate-guard] Skipped removeChild on a node whose parent changed (likely Google Translate).',
        );
      }
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    this: Node,
    newNode: T,
    referenceNode: Node | null,
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      if (process.env.NODE_ENV !== 'production') {
        // eslint-disable-next-line no-console
        console.warn(
          '[translate-guard] Skipped insertBefore with a reference node whose parent changed (likely Google Translate).',
        );
      }
      return newNode;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

if (typeof window !== 'undefined') {
  installGoogleTranslateDomGuard();
}
